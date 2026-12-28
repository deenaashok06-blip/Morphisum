<p align="center">
  <img src="public/assets/aistudio/morphisum-logo_684b8001.png" alt="Morphisum logo" width="280" />
</p>

# Morphisum

An end-to-end prototype mapping a pharmaceutical division—from R&D bench synthesis and chemical stores through commercial manufacturing, quality investigations, SOP change impact, and buyer-facing supplier verification.

## Why this exists

Morphisum grew out of problems faced as scientists working in the pharma industry: batches waiting on release with no clear owner, lab inventory drifting from notebook records, SOP or method revisions rippling into reference standards without clear visibility, corrective actions closed on paper that kept recurring, and buyers with no straightforward way to inspect how manufacturers handle problems. This prototype maps how those connected functions share operational and compliance metadata in one place. All data is synthetic; no information from any employer is used.
<img width="1540" height="790" alt="image" src="https://github.com/user-attachments/assets/ee11f257-452a-48e7-9aa9-02401186d021" />


## What is mapped across the division

### 1. Morphisum Trace (R&D to market lifecycle & quality)
- **9-stage pipeline across 5 synthetic sites**: Connects `Wet Lab`, `Kilo Lab`, `Pilot Plant`, `Tech Transfer`, `Commercial API`, `Formulation`, `Packaging`, `Serialization`, and `Distribution` across R&D, pilot, API, drug product, and 3PL logistics facilities (down to buildings, floors, rooms, stability chambers, and retain vaults).
- **Control Tower, Pipeline Board & Stage View**: Tracks batch status, hold-time limits, OEB containment ratings, and project progress.
- **Bottlenecks & "Where Is It" search**: Surfaces stuck batches, owners, and escalation notes; includes a natural-language search endpoint with keyword fallback.
- **Quality & Investigations hub**: Tracks site-based OOS investigations, CAPA records, Gemba and internal audit walks, interactive 6M Fishbone diagrams, and 5-Why chains.
- **Trace Audit Trail**: Logs lifecycle actions and review decisions.
  <img width="1885" height="797" alt="image" src="https://github.com/user-attachments/assets/c8f5b99d-e79e-4531-9936-6c3046cc28fa" />
  
  <img width="1885" height="800" alt="image" src="https://github.com/user-attachments/assets/bb43ccbc-79a9-46e7-bf58-3a60cb573865" />



### 2. Morphisum Inventory & Order-to-Receipt (lab stores & procurement)
- **Central store & container registry**: Tracks chemicals, solvents, reagents, and reference standards with storage conditions and hazard classifications.
- **Order-to-receipt workflow**: Covers `My Orders`, `Goods Receipt`, `Store Overview`, `Handover & Pickup`, and draft pickup notifications based on hazard class and cold-chain rules.
- **ELN sync simulator & Exceptions Queue**: Parses free-text lab notebook entries into structured deductions and routes ambiguous items for review.
- **Cycle Count, Scientist View & Audit Trail**: Supports reconciliation checks, scientist lookups, and transaction history.
<img width="1881" height="806" alt="image" src="https://github.com/user-attachments/assets/73d33490-5c3e-43d2-b3b4-89698f74b020" />


<img width="1867" height="790" alt="image" src="https://github.com/user-attachments/assets/384b6bc3-b07d-4c0f-b558-2a8acb065aa4" />


### 3. Morphisum SOP Variations (change impact)
- **Standards Register & Dashboard**: Catalogs primary, working, secondary, and impurity reference standards linked to SOPs and analytical methods.
- **Change Impact Simulator**: Traces method or SOP revisions to affected standards and commercial batches in scope, with AI-drafted QA risk summaries (plus fallback).
- **Decision Audit Trail**: Records QA disposition choices.
<img width="1871" height="802" alt="image" src="https://github.com/user-attachments/assets/5905dbe0-d942-40dd-89e1-fb240f67fb43" />

<img width="1880" height="806" alt="image" src="https://github.com/user-attachments/assets/fec398fa-2520-48ec-9867-2e00ddd22982" />


### 4. Morphisum Verify (buyer-facing supplier explorer)
- **Buyer explorer & India map**: Search, filter, sort by individual metrics (no composite score), and toggle card grid or SVG map across 12 fictional Indian API, formulation, and vaccine/injectable sites.
- **Supplier profile (8 sections)**: Mandatory always-visible header disclosures (open major findings, expired approvals, last inspection outcome), read-only Trace data lineage, approvals timeline, 3-year inspection history, CAPA days-to-close chart, 36-month deviation/OOS trend, quarterly release/delivery charts, evidence & verification panel (auditors, ref IDs, fixed flat fees), and capabilities summary.
- **Compare view**: Side-by-side comparison for up to 3 suppliers with a highlighted approvals matrix, overlaid trends, and print export.
- **Verification log**: Browser SHA-256 hash-chained log (`prevHash` to `hash`) with a live integrity check.
- **Plant view & Consent Center**: Shows what buyers see, lets sites set non-mandatory sections to `Summary only`, `Summary + metrics`, or `Hidden`, and keeps a buyer access log.
- **Watchlist & requests**: Tracks expiring/expired approvals, open major findings, overdue CAPAs, and submitted access, audit-slot, or quote requests.
- **Guarded buyer assistant**: Answers from a JSON snapshot via `/api/gemini/verify-assistant`, cites record IDs and evidence levels, replies `"Not found in verified records"` when data is absent, labels AI output `"AI draft, requires human review"`, refuses approve/reject recommendations, and falls back to keyword matching.
- **Guided demo**: Six-step walkthrough from Hyderabad API search through expiring filters, profile inspection, comparison, and watchlist alerts.
<img width="1882" height="806" alt="image" src="https://github.com/user-attachments/assets/b8a57252-12cc-48b2-8969-1b3efd1b3887" />

<img width="1867" height="792" alt="image" src="https://github.com/user-attachments/assets/0805cf5a-5e53-48ee-961a-df091c2ed0df" />

<img width="1872" height="787" alt="image" src="https://github.com/user-attachments/assets/3878d58a-998c-4cd5-8ab9-5904b6425a26" />

<img width="1872" height="740" alt="image" src="https://github.com/user-attachments/assets/fbc7facc-69d3-4cd7-99b9-308cd5703e80" />

<img width="1875" height="800" alt="image" src="https://github.com/user-attachments/assets/b263dd31-61c0-4c2b-8551-5e2d31d22493" />

<img width="1870" height="805" alt="image" src="https://github.com/user-attachments/assets/28c6daf8-5f8a-4566-9853-926ca2294802" />

<img width="1855" height="792" alt="image" src="https://github.com/user-attachments/assets/a154eea5-0e24-40be-aae9-eb8435a8e82c" />


## Key design decisions and trade-offs

- **One connected layer, read-only boundaries**: Verify imports `TRACE_BATCHES`, `INITIAL_OOS_INVESTIGATIONS`, and `INITIAL_CAPA_RECORDS` read-only without changing Trace files. *Trade-off*: aggregate snapshots instead of live bi-directional sync. *Why*: buyer views should not modify validated plant systems.
- **Evidence levels instead of one score**: Items carry `self-declared`, `system-generated`, or `third-party-verified` labels with no overall ranking. *Trade-off*: no single score to sort by. *Why*: a composite number hides what was independently checked.
- **Mandatory disclosures with a consent center**: Headline risk fields stay locked visible while other sections follow site consent. *Trade-off*: suppliers cannot hide headline status. *Why*: prevents selective omission.
- **Metadata only in Verify**: No formulas, process details, or batch records are exposed to buyers. *Trade-off*: technical review still requires direct audits. *Why*: protects supplier IP.

## Limitations (what this prototype does not prove)

- All sites, batches, standards, orders, inspections, auditors, fees, and buyer records are synthetic and fictional.
- Regulatory labels, citations, and approval names are illustrative and have not been validated against current regulations.
- There is no database or live integration with real LIMS, ELN, QMS, MES, or ERP systems.
- The SHA-256 verification log runs in the browser, so it is tamper-evident by design only; real integrity requires server-side storage or external anchoring.
- The AI endpoints and buyer assistant have not been formally evaluated for accuracy.
- No customer validation yet. A Verify profile does not replace a buyer's own qualification or audit and is not a regulatory approval.

## Tech stack and architecture

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React icons, Recharts 3.
- **Server**: Express 4 (`server.ts`, port `3000`) serving Vite middleware in development and `dist/` in production.
- **Server API routes (`@google/genai`)**:
  - `POST /api/gemini/verify-assistant` — Interactions API (`ai.interactions.create`, `gemini-helium`, `store: false`, JSON schema).
  - Plant-side routes: `/api/gemini/risk-summary`, `/api/gemini/parse-eln`, `/api/gemini/draft-notification`, `/api/gemini/trace-search`, `/api/gemini/trace-bottlenecks` (`ai.models.generateContent`, `gemini-3.8-flash`).
- **Hashing**: Browser Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`) in `src/data/verifyTrustData.ts` with a non-WebCrypto fallback.
- **Storage**: Bundled synthetic datasets in `src/data/*.ts`; React state manages session changes. Only Verify watchlist IDs, consent settings, and buyer requests persist in `localStorage`.

## Setup

```bash
npm install
cp .env.example .env
# Optional: set GEMINI_API_KEY in .env (leave blank to use built-in fallbacks)
npm run dev
```

Open `http://localhost:3000`. Other scripts: `npm run build` (Vite production build) and `npm run lint` (`tsc --noEmit`).

`.env.example`:

```bash
GEMINI_API_KEY=
APP_URL=
```

Never commit `.env` or any real API key (`.gitignore` excludes `.env*` except `.env.example`).

## Next steps

- Validate workflows, mandatory disclosures, and consent controls with QA, QC, lab operations, and procurement teams.
- Evaluate accuracy, citation grounding, and refusal behavior on the buyer assistant and plant-side parsers.
- Replace browser-only storage and synthetic datasets with authenticated server-side persistence and anchored verification logs.

## Notice

This project is an independent prototype and is not affiliated with any employer, manufacturer, or regulatory authority.
