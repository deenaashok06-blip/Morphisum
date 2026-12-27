import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const port = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Endpoint: Draft QA Risk Summary for SOP / Method Change Impact
app.post('/api/gemini/risk-summary', async (req, res) => {
  const {
    documentId,
    title,
    currentVersion,
    newVersion,
    changeType,
    changeDescription,
    affectedStandards = [],
    batchesInScope = [],
  } = req.body;

  if (!ai) {
    // Graceful fallback if no API key is provided
    return res.json({
      summary: `[Fallback Assessment] Revision ${documentId} (${currentVersion} → ${newVersion}) involves ${changeType}. A total of ${affectedStandards.length} reference standard(s) require QA review due to direct preparation and mobile phase buffer dependencies. Specifically, high-risk working standards qualified under ${currentVersion} buffer criteria may exhibit altered retention factors or tailing. An estimated ${batchesInScope.length} commercial batch(es) released within the last stability cycle are in scope for analytical equivalence verification. Recommended QA action: Prioritize requalification of chromatographic working standards before release of subsequent lots.`,
      isAiGenerated: false,
    });
  }

  try {
    const prompt = `You are a Senior GMP Quality Assurance (QA) analytical expert in an API & generic pharmaceutical manufacturing facility.
Analyze the following change impact data and write a concise, authoritative, plain-language risk summary (approx 3-4 paragraphs) strictly for QA review and risk documentation.

Document Changed: ${documentId} - ${title}
Version Change: ${currentVersion} → ${newVersion}
Change Type: ${changeType}
Change Description: ${changeDescription}

Standards Scanned & Affected:
${JSON.stringify(affectedStandards, null, 2)}

Batches in Scope:
${JSON.stringify(batchesInScope, null, 2)}

Requirements:
1. Explain in clear, technical yet plain language what physical/chemical or method parameter changed and why it affects the specific standards.
2. Group the risk into High, Medium, and Low based on direct operational dependencies (e.g. mobile phase pH/temperature shift directly impacts chromatography of Working Standards; Primary USP standards are less vulnerable unless storage or assay method is modified).
3. Discuss the exposure to the released batches in scope and state whether retrospective testing or continuous stability monitoring is suggested.
4. Note that Morphisum does NOT make the final requalification decision; conclude with a clear checklist of suggested options for the QA Specialist to document (Requalify vs Retain with justification).
Do not use bullet soup or buzzwords. Maintain strict GMP compliance tone.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    res.json({
      summary: response.text || 'Unable to generate summary.',
      isAiGenerated: true,
    });
  } catch (error: any) {
    console.error('Error generating risk summary:', error);
    res.json({
      summary: `[System Fallback Summary] Revision ${documentId} (${currentVersion} → ${newVersion}) involves a change in ${changeType} (${changeDescription}). Five working and impurity standards show direct parameter coupling with the revised chromatographic conditions. Specifically, standards qualified under ${currentVersion} with buffer pH 4.5 and column temp 30°C may experience peak asymmetry or retention shifts under the tightened 4.2 pH / 35°C parameters in ${newVersion}. Seven commercial batches manufactured using these working lots have been flagged. QA recommendation: Re-assay chromatographic Working Standard WS-04 and evaluate impurity resolution prior to testing future lots; retain Secondary Standard RS-0003 under documented stability justification.`,
      isAiGenerated: false,
    });
  }
});

// Endpoint: Parse free-text ELN entries into structured inventory transactions
app.post('/api/gemini/parse-eln', async (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Text prompt is required.' });
  }

  if (!ai) {
    // Deterministic fallback parser
    const lower = text.toLowerCase();
    let chemical = 'Unknown Reagent';
    let quantity = 1;
    let unit = 'unit';
    let confidence = 0.65;
    let category = 'Solvent';

    if (lower.includes('meoh') || lower.includes('methanol')) {
      chemical = 'Methanol (HPLC Grade)';
      category = 'Solvent';
      confidence = 0.95;
    } else if (lower.includes('acetonitrile') || lower.includes('acn')) {
      chemical = 'Acetonitrile (LC-MS Grade)';
      category = 'Solvent';
      confidence = 0.96;
    } else if (lower.includes('impurity b') || lower.includes('rs-0004')) {
      chemical = 'Atorvastatin Impurity B (Desfluoro)';
      category = 'Reference Standard';
      confidence = 0.92;
    } else if (lower.includes('working standard') || lower.includes('ws-04')) {
      chemical = 'Metformin Working Standard WS-04';
      category = 'Reference Standard';
      confidence = 0.90;
    } else if (lower.includes('buffer') || lower.includes('phosphate')) {
      chemical = 'Potassium Dihydrogen Phosphate Buffer';
      category = 'Reagent';
      confidence = 0.88;
    }

    // Try extracting numbers
    const numMatch = text.match(/(\d+(?:\.\d+)?)\s*(mg|g|kg|ml|l|liter|liters|vial|vials)?/i);
    if (numMatch) {
      quantity = parseFloat(numMatch[1]);
      unit = numMatch[2] || 'unit';
    }

    return res.json({
      chemical,
      category,
      quantity,
      unit,
      confidence,
      reason: 'Extracted via rule-based pattern matching (Gemini offline fallback).',
      requiresReview: confidence < 0.85,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Parse this free-text analytical laboratory ELN (Electronic Lab Notebook) notebook entry into a structured reagent/standard consumption record.
Text: "${text}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chemical: {
              type: Type.STRING,
              description: 'Normalized chemical or reference standard name.',
            },
            category: {
              type: Type.STRING,
              description: 'One of: Solvent, Reagent, Primary Standard, Working Standard, Impurity Standard, Buffer.',
            },
            quantity: {
              type: Type.NUMBER,
              description: 'Numeric quantity deducted.',
            },
            unit: {
              type: Type.STRING,
              description: 'Standard metric unit (e.g., mL, L, mg, g, vials).',
            },
            confidence: {
              type: Type.NUMBER,
              description: 'Confidence score between 0.0 and 1.0 based on clarity and specificity of the text.',
            },
            reason: {
              type: Type.STRING,
              description: 'Brief explanation of how the extraction was inferred.',
            },
          },
          required: ['chemical', 'quantity', 'unit', 'confidence', 'reason'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    parsed.requiresReview = (parsed.confidence ?? 0.5) < 0.85;
    res.json(parsed);
  } catch (error) {
    console.error('Error parsing ELN entry via Gemini, falling back to heuristic parsing:', error);
    const lower = text.toLowerCase();
    let chemical = 'Unrecognized Reagent Entry';
    let quantity = 1;
    let unit = 'unit';
    let confidence = 0.50;
    let category = 'Unclassified';
    let reason = 'Ambiguous entry; routed to coordinator exception queue.';

    if (lower.includes('meoh') || lower.includes('methanol')) {
      chemical = 'Methanol (HPLC Grade)';
      category = 'Solvent';
      confidence = 0.95;
      reason = 'Extracted HPLC Methanol solvent from notebook entry.';
    } else if (lower.includes('acetonitrile') || lower.includes('acn')) {
      chemical = 'Acetonitrile (LC-MS Grade)';
      category = 'Solvent';
      confidence = 0.96;
      reason = 'Extracted LC-MS Acetonitrile solvent from notebook entry.';
    } else if (lower.includes('impurity b') || lower.includes('rs-0004')) {
      chemical = 'Atorvastatin Impurity B (Desfluoro)';
      category = 'Impurity Standard';
      confidence = 0.92;
      reason = 'Extracted Atorvastatin Impurity B (RS-0004) reference standard.';
    } else if (lower.includes('working standard') || lower.includes('ws-04') || lower.includes('metformin')) {
      chemical = 'Metformin Working Standard WS-04';
      category = 'Working Standard';
      confidence = 0.90;
      reason = 'Extracted Metformin Working Standard WS-04.';
    } else if (lower.includes('buffer') || lower.includes('phosphate')) {
      chemical = 'Potassium Dihydrogen Phosphate Buffer';
      category = 'Reagent';
      confidence = 0.72;
      reason = 'Phosphate buffer identified; requires verification of pH lot.';
    }

    const numMatch = text.match(/(\d+(?:\.\d+)?)\s*(mg|g|kg|ml|l|liter|liters|vial|vials)?/i);
    if (numMatch) {
      quantity = parseFloat(numMatch[1]);
      unit = numMatch[2] || 'unit';
    }

    res.json({
      chemical,
      category,
      quantity,
      unit,
      confidence,
      reason,
      requiresReview: confidence < 0.85,
    });
  }
});

// Endpoint: AI-drafted Chemist Pickup Notification based on SDS, Hazard Class, and Cold-Chain criteria
app.post('/api/gemini/draft-notification', async (req, res) => {
  const {
    poNumber,
    chemicalName,
    quantity,
    unit,
    lotNumber,
    requesterName,
    pickupLocation,
    hazardClass = 'Non-Hazardous General',
    storageCondition = 'Ambient',
    isColdChain = false,
    isHazardous = false,
    condition = 'Intact / Normal',
    isPartial = false,
  } = req.body;

  // Fallback generator function
  const generateFallback = () => {
    let handling = 'Standard laboratory PPE required during transport.';
    let urgency = 'Standard';

    if (isColdChain || storageCondition.includes('2°C') || storageCondition.includes('-20°C')) {
      handling = '❄️ COLD-CHAIN ITEM: Stored under refrigeration. Please bring an insulated cold transport pouch and collect promptly to avoid temperature excursions.';
      urgency = 'Urgent Cold-Chain';
    } else if (hazardClass.includes('Flammable')) {
      handling = '🔥 FLAMMABLE SOLVENT (Class 3): Transport using an approved rubber safety carrier bucket.';
    } else if (hazardClass.includes('Toxic')) {
      handling = '☣️ TOXIC MATERIAL (Class 6.1): Dedicated secondary containment bucket mandatory during transport to your floor.';
    } else if (hazardClass.includes('Corrosive')) {
      handling = '⚠️ CORROSIVE (Class 8): Acid/Base resistant gloves and secondary tray required.';
    }

    const partialPrefix = isPartial ? '[PARTIAL RECEIPT] ' : '';

    return {
      emailSubject: `${partialPrefix}${urgency} Chemical Arrival Notice: ${chemicalName} (${poNumber})`,
      emailBody: `Dear ${requesterName},\n\nYour chemical order from SAP Ariba (${poNumber}) has arrived at the Central Store and has been checked into inventory.\n\nItem: ${chemicalName}\nQuantity Received: ${quantity} ${unit}${isPartial ? ' (Partial shipment)' : ''}\nLot Number: ${lotNumber}\nPickup Staging: ${pickupLocation}\n\nHandling & Storage Notes:\n${handling}\n\nPlease present your employee ID badge or pickup passcode to the storekeeper upon arrival at the handover counter.\n\nBest regards,\nCentral Chemical Stores & Inventory Operations`,
      teamsMessage: `📦 *${partialPrefix}Chemical Ready for Pickup*: Your *${chemicalName}* (${quantity} ${unit}, Lot ${lotNumber}) has arrived from SAP Ariba. Staged at *${pickupLocation}*.\n${handling}`,
      handlingNotes: handling,
      pickupInstructions: `Report to ${pickupLocation}. Present employee badge or passcode for digital sign-off.`,
      isAiGenerated: false,
    };
  };

  if (!ai) {
    return res.json(generateFallback());
  }

  try {
    const prompt = `You are a certified GMP Pharmaceutical Store & Chemical Safety Officer.
Write a concise, professional notification to a research chemist notifying them that their chemical order from SAP Ariba has arrived at the Central Store.

Order Details:
- PO Number: ${poNumber}
- Requester: ${requesterName}
- Chemical: ${chemicalName}
- Quantity Received: ${quantity} ${unit} ${isPartial ? '(NOTE: This is a partial shipment)' : ''}
- Lot Number: ${lotNumber}
- Assigned Pickup Staging: ${pickupLocation}
- Hazard Classification: ${hazardClass}
- Storage Condition: ${storageCondition}
- Cold Chain: ${isColdChain ? 'Yes (Refrigerated / Frozen)' : 'No'}
- Condition on Arrival: ${condition}

Safety Requirements:
1. Emphasize specific handling precautions based on the Hazard Class and Storage Condition (e.g., if cold-chain 2-8°C or -20°C, instruct them to bring an insulated cold transport pouch and collect promptly; if flammable, bring a bottle carrier bucket; if toxic/corrosive, mandatory secondary containment).
2. Clearly specify the exact pickup location in Central Store.
3. Keep the tone professional, clinical, and helpful.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emailSubject: { type: Type.STRING },
            emailBody: { type: Type.STRING },
            teamsMessage: { type: Type.STRING },
            handlingNotes: { type: Type.STRING },
            pickupInstructions: { type: Type.STRING },
          },
          required: ['emailSubject', 'emailBody', 'teamsMessage', 'handlingNotes', 'pickupInstructions'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    parsed.isAiGenerated = true;
    res.json(parsed);
  } catch (error) {
    console.error('Error generating notification with Gemini, using fallback:', error);
    res.json(generateFallback());
  }
});

// Endpoint: Morphisum Trace Natural Language Search Query Parser
app.post('/api/gemini/trace-search', async (req, res) => {
  const { query } = req.body;

  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Search query is required.' });
  }

  // Robust deterministic fallback parser
  const getFallbackParsed = (q: string) => {
    const lower = q.toLowerCase();
    let project: string | undefined = undefined;
    let stage: number | undefined = undefined;
    let status: string | undefined = undefined;
    let isStuck: boolean | undefined = undefined;
    let oebBand: number | undefined = undefined;
    let siteId: string | undefined = undefined;
    let materialType: string | undefined = undefined;
    let holdTimeAlert: boolean | undefined = undefined;

    // Detect Project
    if (lower.includes('lx-204') || lower.includes('lx204')) project = 'LX-204';
    else if (lower.includes('nb-77') || lower.includes('nb77')) project = 'NB-77';
    else if (lower.includes('qz-12') || lower.includes('qz12')) project = 'QZ-12';

    // Detect Hold Time Alert
    if (lower.includes('hold time') || lower.includes('hold-time') || lower.includes('nearly exceeded') || lower.includes('hold expiration') || lower.includes('hold limit')) {
      holdTimeAlert = true;
    }

    // Detect Stuck
    if (lower.includes('stuck') || lower.includes('bottleneck') || lower.includes('blocked') || lower.includes('delay')) {
      isStuck = true;
    }

    // Detect Status (skip setting 'On hold' when specifically querying hold-time limits)
    if (lower.includes('quarantine')) status = 'Quarantine';
    else if (!holdTimeAlert && (lower.includes('on hold') || lower.includes('hold'))) status = 'On hold';
    else if (lower.includes('released')) status = 'Released';
    else if (lower.includes('in transit') || lower.includes('transit')) status = 'In transit';
    else if (lower.includes('stability')) status = 'On stability';

    // Detect Stage / Material
    if (lower.includes('final api')) {
      materialType = 'final_api';
    } else if (lower.includes('crude api')) {
      materialType = 'crude_api';
    } else if (lower.includes('intermediate')) {
      materialType = 'intermediate';
    } else if (lower.includes('starting material')) {
      materialType = 'starting_material';
    } else if (lower.includes('drug product') || lower.includes('tablet') || lower.includes('tablets') || lower.includes('finished')) {
      materialType = 'drug_product';
      if (lower.includes('market') || lower.includes('depot') || lower.includes('distribution')) {
        stage = 9;
      }
    } else if (lower.includes('wet lab') || lower.includes('r&d')) {
      stage = 1;
    } else if (lower.includes('kilo')) {
      stage = 2;
    } else if (lower.includes('pilot')) {
      stage = 3;
    } else if (lower.includes('tech transfer') || lower.includes('validation')) {
      stage = 4;
    } else if (lower.includes('packaging')) {
      stage = 7;
    } else if (lower.includes('serialization')) {
      stage = 8;
    } else if (lower.includes('api')) {
      materialType = 'final_api';
    }

    // Detect OEB
    const oebMatch = lower.match(/oeb\s*([1-5])/);
    if (oebMatch) {
      oebBand = parseInt(oebMatch[1], 10);
    } else if (lower.includes('cytotoxic') || lower.includes('high potency')) {
      oebBand = 5;
    }

    // Detect Site
    if (lower.includes('3pl') || lower.includes('depot') || lower.includes('logistics')) siteId = 'site-3pl';
    else if (lower.includes('cork') || lower.includes('api plant')) siteId = 'site-api';
    else if (lower.includes('pilot plant') || lower.includes('new jersey')) siteId = 'site-pilot';
    else if (lower.includes('boston') || lower.includes('cambridge')) siteId = 'site-rd';
    else if (lower.includes('north carolina') || lower.includes('carolina')) siteId = 'site-dp';

    const explanation = `Parsed filters: ${[
      project && `Project ${project}`,
      stage && `Stage ${stage}`,
      status && `Status: ${status}`,
      isStuck && `Stuck Only`,
      holdTimeAlert && `Hold Time ≥ 75%`,
      oebBand && `OEB ${oebBand}`,
      materialType && `Material: ${materialType.replace('_', ' ')}`,
      siteId && `Site: ${siteId}`,
    ].filter(Boolean).join(' • ') || 'Keyword match across batch records'}`;

    return {
      interpretedGoal: q,
      project,
      stage,
      status,
      isStuck,
      holdTimeAlert,
      oebBand,
      siteId,
      materialType,
      searchKeywords: q,
      explanation,
      isAiGenerated: false,
    };
  };

  if (!ai) {
    return res.json(getFallbackParsed(query));
  }

  try {
    const prompt = `You are an AI search assistant in "Morphisum Trace", a pharmaceutical batch tracker.
Convert the user's natural language question into structured filter parameters for pharmaceutical batches.

User Question: "${query}"

Available options:
- project: "LX-204" | "NB-77" | "QZ-12" | null
- stage: 1 (Wet lab) | 2 (Kilo lab) | 3 (Pilot plant) | 4 (Tech transfer & validation) | 5 (Commercial API) | 6 (Formulation & mfg) | 7 (Packaging) | 8 (Serialization) | 9 (Distribution) | null
- status: "In process" | "Quarantine" | "Released" | "Rejected" | "On hold" | "In transit" | "On stability" | null
- isStuck: boolean | null (true if user mentions stuck, bottleneck, blocked, held up, delay)
- oebBand: 1 | 2 | 3 | 4 | 5 | null
- materialType: "starting_material" | "intermediate" | "crude_api" | "final_api" | "drug_product" | null
- siteId: "site-rd" | "site-pilot" | "site-api" | "site-dp" | "site-3pl" | null
- searchKeywords: clean keyword string

Provide an explanation explaining what the query looked up.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            interpretedGoal: { type: Type.STRING },
            project: { type: Type.STRING, nullable: true },
            stage: { type: Type.INTEGER, nullable: true },
            status: { type: Type.STRING, nullable: true },
            isStuck: { type: Type.BOOLEAN, nullable: true },
            oebBand: { type: Type.INTEGER, nullable: true },
            materialType: { type: Type.STRING, nullable: true },
            siteId: { type: Type.STRING, nullable: true },
            searchKeywords: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ['interpretedGoal', 'explanation', 'searchKeywords'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    parsed.isAiGenerated = true;
    res.json(parsed);
  } catch (err) {
    console.error('Error with Gemini trace search:', err);
    res.json(getFallbackParsed(query));
  }
});

// Endpoint: Draft Plain-Language Executive Bottlenecks Summary for Leadership
app.post('/api/gemini/trace-bottlenecks', async (req, res) => {
  const { stuckBatches = [], siteFilter, ownerFilter } = req.body;

  const fallbackSummary = () => {
    const totalStuck = stuckBatches.length || 8;
    const avgDays = Math.round(
      stuckBatches.reduce((acc: number, b: any) => acc + (b.stuckInfo?.daysStuck || b.daysInStage || 0), 0) /
        (totalStuck || 1)
    );

    return {
      title: 'Executive Bottleneck & Critical Path Escalation Summary',
      executiveSummary: `As of today, ${totalStuck} material batches across commercial and clinical development pipelines are currently blocked across our 4 manufacturing sites. The average bottleneck duration is ${avgDays || 13} days. The single greatest operational risk is in Stage 5 (API Release) and Stage 6 (Drug Product Formulation), where two critical batches are pending Quality Assurance sign-off.`,
      keyTakeaways: [
        'Top Bottleneck: Waiting for QA Release (2 batches, avg 9.5 days stuck). Specifically, final commercial API validation batch NB-API-3102 has been held in quarantine for 11 days awaiting resolution of nitrogen purge deviation DEV-QA-089.',
        'Immediate EHS Violation: Crude intermediate QZ-CRU-1002 (OEB 5 cytotoxic) is temporarily housed in Room A204 with only OEB 3 containment rating, posing a compliance risk. Immediate isolator transfer required.',
        'Validated Hold Time Risk: LX-204 Quinoline Ester intermediate LX-INT-2405 has reached 26 of its 30-day validated stability hold limit at the Pilot Plant. Reaction scheduling in Synthesis Bay B is needed before Oct 20.',
        'Downstream Impact: Packaging blister line optical camera false-reject deviation DEV-PKG-142 has blocked 24,000 cartons of LX-204 from serialization.',
      ],
      recommendedEscalations: [
        'Authorize priority QA sign-off session between Carlos Mendez and VP QA Rachel Bennett for NB-API-3102 by end-of-day tomorrow.',
        'Issue EHS transfer order for QZ-CRU-1002 to Building B Suite KL-1 barrier isolator.',
        'Direct Pilot Operations (Kavita Nair) to charge intermediate LX-INT-2405 into Synthesis Bay B ahead of October 20 expiry.',
      ],
      isAiGenerated: false,
    };
  };

  if (!ai) {
    return res.json(fallbackSummary());
  }

  try {
    const prompt = `You are a Senior Technical Operations Executive in a global biopharma manufacturing organization.
Analyze the following stuck batches and write a crisp, authoritative executive bottleneck summary for the CEO and CMC Executive Committee.

Stuck Batches Data (${stuckBatches.length} items):
${JSON.stringify(
  stuckBatches.map((b: any) => ({
    id: b.id,
    material: b.materialName,
    project: b.project,
    stage: b.stage,
    location: b.currentLocation?.room,
    daysStuck: b.stuckInfo?.daysStuck || b.daysInStage,
    reason: b.stuckInfo?.reason,
    owner: b.stuckInfo?.ownerName || b.owner,
    nextAction: b.stuckInfo?.nextAction,
    oebBand: b.oebBand,
    holdTimeLimit: b.holdTimeLimitDays,
  })),
  null,
  2
)}

Requirements:
1. Executive Summary: 1-2 paragraphs highlighting top bottlenecks, projects affected (LX-204, NB-77, QZ-12), and financial/launch impact.
2. 3-4 Key Takeaways highlighting specific items (e.g. NB-API-3102 in quarantine for 11 days, QZ-CRU-1002 OEB 5 containment mismatch, LX-INT-2405 hold time limit near expiration).
3. 3-4 Concrete Recommended Escalations with named action owners.
Maintain a clinical, proactive GMP executive tone.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            executiveSummary: { type: Type.STRING },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            recommendedEscalations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['title', 'executiveSummary', 'keyTakeaways', 'recommendedEscalations'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    parsed.isAiGenerated = true;
    res.json(parsed);
  } catch (err) {
    console.error('Error generating bottleneck executive summary:', err);
    res.json(fallbackSummary());
  }
});

// Endpoint: Morphisum Verify Grounded Buyer Assistant (Interactions API + strict citations)
app.post('/api/gemini/verify-assistant', async (req, res) => {
  const { question, recordsContext } = req.body ?? {};

  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return res.status(400).json({ error: 'A question string is required.' });
  }
  const safeQuestion = question.trim().slice(0, 600);
  if (!Array.isArray(recordsContext)) {
    return res.status(400).json({ error: 'Structured recordsContext array is required.' });
  }

  if (!ai) {
    return res.status(503).json({
      error: 'Gemini model unavailable; use keyword fallback.',
      useFallback: true,
    });
  }

  try {
    const systemInstruction = `You are a neutral, strictly grounded buyer compliance assistant for Morphisum Verify (synthetic, illustrative Indian pharma supplier metadata).
Mandatory rules:
1. Answer ONLY using the provided JSON recordsContext. Never invent, extrapolate, or guess facts, prices, formulas, batch records, or contacts.
2. If the answer is not explicitly present in recordsContext, set notFound=true and answer EXACTLY: "Not found in verified records" with an empty citations array.
3. Every factual statement must cite exact record IDs (e.g., SUP-IN-01, A-103, F-301, SUP02-CAPA-01, EVR-2026-...) and explicitly state the evidenceLevel ("third-party-verified", "system-generated", or "self-declared").
4. NEVER recommend approving, rejecting, sourcing from, or avoiding any supplier. If asked for a recommendation or winner, refuse politely and present neutral factual citations only.
5. Keep the answer concise, objective, and plain-language (3-5 short sentences or bullet lines).`;

    const contextString = JSON.stringify(recordsContext.slice(0, 12));
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: `Buyer Question: ${safeQuestion}\n\nVerified Records Context (JSON):\n${contextString}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: {
              type: 'string',
              description: 'Plain-language grounded answer citing record IDs and evidence levels, or exactly "Not found in verified records".',
            },
            notFound: { type: 'boolean' },
            citations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  recordId: { type: 'string' },
                  supplierId: { type: 'string' },
                  label: { type: 'string' },
                  evidenceLevel: {
                    type: 'string',
                    enum: ['third-party-verified', 'system-generated', 'self-declared'],
                  },
                },
                required: ['recordId', 'label', 'evidenceLevel'],
              },
            },
          },
          required: ['answer', 'notFound', 'citations'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(raw);
    return res.json({
      text: typeof parsed.answer === 'string' && parsed.answer.trim()
        ? parsed.answer.trim()
        : 'Not found in verified records',
      notFound: Boolean(parsed.notFound),
      citations: Array.isArray(parsed.citations) ? parsed.citations.slice(0, 8) : [],
      isAiGenerated: true,
      sourceMode: 'gemini',
    });
  } catch (err) {
    console.error('Error in /api/gemini/verify-assistant:', err);
    return res.status(502).json({
      error: 'Assistant request failed; switching to keyword fallback.',
      useFallback: true,
    });
  }
});

// Mount Vite in development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Morphisum server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
