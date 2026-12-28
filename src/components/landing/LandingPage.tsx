import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { AppModule } from '../../context/AppContext';
import {
  MorphisumAnimatedLogo,
  MorphisumMark,
  MORPHISUM_COLORS,
} from './MorphisumAnimatedLogo';

interface LandingPageProps {
  onEnterApp: (module?: AppModule) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LIFECYCLE_STAGES = [
  'Wet Lab',
  'Kilo Lab',
  'Pilot',
  'Tech Transfer',
  'API',
  'Formulation',
  'Packaging',
  'Serialization',
  'Distribution',
];

const SCOPE_ITEMS = [
  { value: '4', label: 'Connected modules' },
  { value: '60', label: 'Traced batches' },
  { value: '9', label: 'Lifecycle stages' },
  { value: '5', label: 'Plant & 3PL sites' },
  { value: '12', label: 'Supplier profiles in Verify' },
];

const DESIGN_PRINCIPLES = [
  {
    index: '01',
    title: 'Read-only boundary to validated systems',
    detail:
      'Morphisum Verify imports aggregate lineage directly from Trace records without writing back into plant LIMS, QMS, MES, or ERP workflows.',
  },
  {
    index: '02',
    title: 'Evidence labels instead of an opaque score',
    detail:
      'Records are tagged as self-declared, system-generated, or third-party verified. There is no single composite rating that conceals what was independently checked.',
  },
  {
    index: '03',
    title: 'Metadata only for buyer evaluation',
    detail:
      'Process formulas, manufacturing recipes, and raw batch records stay inside the plant. Buyers see mandatory risk disclosures alongside consent-governed summaries.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const [replayKey, setReplayKey] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const handleReplay = () => {
    setReplayKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar — 3-zone contract: wordmark — 4 concise links — 1 primary CTA */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-[-0.03em] whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] rounded"
          >
            <MorphisumMark className="h-5 w-auto shrink-0" />
            <span>
              <span style={{ color: MORPHISUM_COLORS.navy }}>Morph</span>
              <span style={{ color: MORPHISUM_COLORS.tealDeep }}>isum</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#context"
              className="hover:text-[#0b2545] transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#modules"
              className="hover:text-[#0b2545] transition-colors whitespace-nowrap shrink-0"
            >
              Modules
            </a>
            <a
              href="#architecture"
              className="hover:text-[#0b2545] transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <a
              href="#notice"
              className="hover:text-[#0b2545] transition-colors whitespace-nowrap shrink-0"
            >
              Notice
            </a>
          </nav>

          <button
            onClick={() => onEnterApp('trace')}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b7a72]"
            style={{ backgroundColor: MORPHISUM_COLORS.navy }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#13355f';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = MORPHISUM_COLORS.navy;
            }}
          >
            Enter Workspace
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Stage — Centered Animated Atomic Logo Reveal */}
        <section
          className="relative overflow-hidden border-b border-slate-200/70"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 34%, rgba(191, 230, 226, 0.36) 0%, rgba(244, 249, 248, 0.55) 45%, #ffffff 100%)',
          }}
        >
          {/* Quiet geometric molecular dot matrix background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.38]"
            style={{
              backgroundImage: 'radial-gradient(rgba(11, 37, 69, 0.14) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
              maskImage: 'radial-gradient(ellipse 75% 70% at 50% 38%, black 15%, transparent 80%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 70% at 50% 38%, black 15%, transparent 80%)',
            }}
          />

          <div className="relative max-w-[1120px] mx-auto px-5 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 flex flex-col items-center text-center">
            <MorphisumAnimatedLogo replayKey={replayKey} size="hero" />

            <motion.button
              type="button"
              onClick={handleReplay}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : 1.95 }}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0b7a72] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] rounded px-2 py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay bond animation</span>
            </motion.button>

            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: prefersReducedMotion ? 0 : 1.55,
                ease: EASE_OUT,
              }}
              className="mt-8 max-w-3xl font-bold tracking-[-0.025em] leading-[1.12] [text-wrap:balance]"
              style={{
                fontSize: 'clamp(1.85rem, 3.6vw, 3.1rem)',
                color: MORPHISUM_COLORS.navy,
              }}
            >
              Connecting pharmaceutical operations from wet lab to buyer verification.
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: prefersReducedMotion ? 0 : 1.72,
                ease: EASE_OUT,
              }}
              className="mt-5 max-w-2xl text-[15px] sm:text-base leading-relaxed text-slate-600"
            >
              A working prototype mapping batch traceability, chemical inventory, SOP change
              impact, and evidence-labeled supplier compliance metadata in one read-only layer.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: prefersReducedMotion ? 0 : 1.88,
                ease: EASE_OUT,
              }}
              className="mt-9 flex flex-wrap items-center justify-center gap-6"
            >
              <button
                onClick={() => onEnterApp('trace')}
                className="inline-flex items-center gap-2.5 px-7 py-3 rounded-lg text-sm font-semibold text-white transition-colors shadow-sm cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b7a72]"
                style={{ backgroundColor: MORPHISUM_COLORS.tealDeep }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = MORPHISUM_COLORS.teal;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = MORPHISUM_COLORS.tealDeep;
                }}
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onEnterApp('verify')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b2545] hover:text-[#0b7a72] transition-colors cursor-pointer whitespace-nowrap underline underline-offset-4 decoration-[#bfe6e2] hover:decoration-[#0e8f86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] rounded px-1 py-1"
              >
                <span>Open Buyer Explorer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>
        </section>

        {/* Section 1 — Why Morphisum Exists + Factual Prototype Scope */}
        <section id="context" className="border-b border-slate-200/80 bg-white">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-22">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-tight [text-wrap:balance]"
                  style={{ color: MORPHISUM_COLORS.navy }}
                >
                  Two sides of pharma trust, finally sharing the same thread.
                </h2>
              </div>

              <div className="lg:col-span-7 space-y-4 text-[15px] leading-relaxed text-slate-600 max-w-[65ch]">
                <p>
                  Morphisum grew out of recurring problems seen as scientists working inside the
                  pharmaceutical industry: batches waiting on release with no clear owner, store
                  inventory drifting away from lab notebooks, and SOP or method changes rippling
                  into reference standards without clear visibility.
                </p>
                <p>
                  On the supply side, corrective actions closed on paper often recurred while
                  buyers lacked a clear, evidence-backed way to judge how manufacturers handle
                  issues. This prototype maps how those internal plant workflows and external
                  buyer disclosures connect without altering validated records.
                </p>
              </div>
            </div>

            {/* Quiet factual scope strip derived from repository data */}
            <div className="mt-14 pt-8 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8">
              {SCOPE_ITEMS.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div
                    className="text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight"
                    style={{ color: MORPHISUM_COLORS.navy }}
                  >
                    {item.value}
                  </div>
                  <div className="text-xs sm:text-[13px] text-slate-500">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2 — Asymmetric Bento Grid of the 4 Connected Modules */}
        <section id="modules" className="bg-[#f6f9f9] border-b border-slate-200/80">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="max-w-2xl mb-12">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-[-0.02em]"
                style={{ color: MORPHISUM_COLORS.navy }}
              >
                Four connected division modules
              </h2>
              <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
                Select any module below to jump directly into the working prototype interface.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* 01. Morphisum Trace — Wide Primary Card */}
              <button
                type="button"
                onClick={() => onEnterApp('trace')}
                className="lg:col-span-7 group text-left bg-white border border-slate-200/90 hover:border-[#0b2545]/40 rounded-xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72]"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>Plant Operations · Lifecycle &amp; Quality</span>
                    <span className="font-mono tabular-nums text-slate-400">01</span>
                  </div>
                  <h3
                    className="mt-3 text-xl sm:text-2xl font-bold tracking-[-0.015em] flex items-center justify-between gap-4"
                    style={{ color: MORPHISUM_COLORS.navy }}
                  >
                    <span>Morphisum Trace</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0b7a72] group-hover:translate-x-1 transition-all shrink-0" />
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[60ch]">
                    Follow API, intermediate, and drug product batches across nine stages—from wet
                    lab synthesis through serialization and 3PL distribution. Includes bottleneck
                    escalation, OOS investigations, CAPA records, 6M fishbone, and 5-Why workflows.
                  </p>
                </div>

                {/* Inline 9-stage schematic */}
                <div className="mt-8 pt-6 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[11px] font-medium text-slate-500">
                    {LIFECYCLE_STAGES.map((stage, i) => (
                      <React.Fragment key={stage}>
                        <span className={i === 0 || i === 8 ? 'text-[#0b2545] font-semibold' : ''}>
                          {stage}
                        </span>
                        {i < LIFECYCLE_STAGES.length - 1 && (
                          <span aria-hidden="true" className="text-[#0e8f86]/60">
                            →
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </button>

              {/* 02. Morphisum Verify — Highlighted Teal Accent Card */}
              <button
                type="button"
                onClick={() => onEnterApp('verify')}
                className="lg:col-span-5 group text-left bg-white border border-slate-200/90 hover:border-[#0e8f86]/60 rounded-xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72]"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>Buyer Facing · Read-Only Explorer</span>
                    <span className="font-mono tabular-nums text-slate-400">02</span>
                  </div>
                  <h3
                    className="mt-3 text-xl sm:text-2xl font-bold tracking-[-0.015em] flex items-center justify-between gap-4"
                    style={{ color: MORPHISUM_COLORS.tealDeep }}
                  >
                    <span>Morphisum Verify</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0b7a72] group-hover:translate-x-1 transition-all shrink-0" />
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    Explore 12 synthetic supplier profiles with mandatory risk disclosures,
                    multi-year trend charts, side-by-side comparison, consent controls, a browser
                    SHA-256 verification log, and a citation-limited buyer assistant.
                  </p>
                </div>

                {/* Inline evidence-tier bar */}
                <div className="mt-8 pt-6 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-16 shrink-0 font-mono text-[11px] text-slate-400">Tier 3</span>
                    <span className="h-2 rounded-full flex-1 bg-slate-100 overflow-hidden">
                      <span
                        className="block h-full rounded-full w-4/5"
                        style={{ backgroundColor: MORPHISUM_COLORS.navy }}
                      />
                    </span>
                    <span className="text-[11px] text-slate-500 whitespace-nowrap">
                      Third-party verified
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-16 shrink-0 font-mono text-[11px] text-slate-400">Tier 2</span>
                    <span className="h-2 rounded-full flex-1 bg-slate-100 overflow-hidden">
                      <span
                        className="block h-full rounded-full w-3/5"
                        style={{ backgroundColor: MORPHISUM_COLORS.teal }}
                      />
                    </span>
                    <span className="text-[11px] text-slate-500 whitespace-nowrap">
                      System-generated
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-16 shrink-0 font-mono text-[11px] text-slate-400">Tier 1</span>
                    <span className="h-2 rounded-full flex-1 bg-slate-100 overflow-hidden">
                      <span
                        className="block h-full rounded-full w-2/5"
                        style={{ backgroundColor: MORPHISUM_COLORS.mint }}
                      />
                    </span>
                    <span className="text-[11px] text-slate-500 whitespace-nowrap">
                      Self-declared
                    </span>
                  </div>
                </div>
              </button>

              {/* 03. Morphisum Inventory */}
              <button
                type="button"
                onClick={() => onEnterApp('inventory')}
                className="lg:col-span-5 group text-left bg-white border border-slate-200/90 hover:border-[#0b2545]/40 rounded-xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72]"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>Lab Stores · Order-to-Receipt</span>
                    <span className="font-mono tabular-nums text-slate-400">03</span>
                  </div>
                  <h3
                    className="mt-3 text-xl sm:text-2xl font-bold tracking-[-0.015em] flex items-center justify-between gap-4"
                    style={{ color: MORPHISUM_COLORS.navy }}
                  >
                    <span>Morphisum Inventory</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0b7a72] group-hover:translate-x-1 transition-all shrink-0" />
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    Track chemical containers, hazard classes, cold-chain receiving, and pickup
                    handovers alongside an ELN sync simulator that routes ambiguous notebook
                    deductions into an exception review queue.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                  <span>Orders</span>
                  <span aria-hidden="true">·</span>
                  <span>Goods Receipt</span>
                  <span aria-hidden="true">·</span>
                  <span>ELN Sync</span>
                  <span aria-hidden="true">·</span>
                  <span>Cycle Count</span>
                </div>
              </button>

              {/* 04. Morphisum SOP Variations */}
              <button
                type="button"
                onClick={() => onEnterApp('sop_impact')}
                className="lg:col-span-7 group text-left bg-white border border-slate-200/90 hover:border-[#0b2545]/40 rounded-xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72]"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>Change Control · Standards Impact</span>
                    <span className="font-mono tabular-nums text-slate-400">04</span>
                  </div>
                  <h3
                    className="mt-3 text-xl sm:text-2xl font-bold tracking-[-0.015em] flex items-center justify-between gap-4"
                    style={{ color: MORPHISUM_COLORS.navy }}
                  >
                    <span>Morphisum SOP Variations</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0b7a72] group-hover:translate-x-1 transition-all shrink-0" />
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[60ch]">
                    Map primary, working, secondary, and impurity reference standards to analytical
                    methods and SOPs. Simulate change impact before approval to see which standards
                    and commercial batches fall in scope, backed by a QA decision audit trail.
                  </p>
                </div>

                {/* Inline dependency path visual */}
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-600">
                  <span className="font-medium text-[#0b2545]">SOP Revision</span>
                  <span aria-hidden="true" className="text-[#0e8f86]">
                    →
                  </span>
                  <span className="font-medium text-[#0b2545]">Analytical Method</span>
                  <span aria-hidden="true" className="text-[#0e8f86]">
                    →
                  </span>
                  <span className="font-medium text-[#0b2545]">Reference Standards</span>
                  <span aria-hidden="true" className="text-[#0e8f86]">
                    →
                  </span>
                  <span className="font-medium text-[#0b7a72]">Batches in Scope</span>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Section 3 — Joined Architecture Motif & Design Principles */}
        <section id="architecture" className="bg-white border-b border-slate-200/80">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Custom SVG mirroring the two-atoms-joining Morphisum bond */}
              <div className="lg:col-span-6">
                <div className="text-xs font-medium text-slate-500 mb-4">
                  How the two halves connect
                </div>
                <svg
                  viewBox="0 0 640 326"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Diagram showing plant-side modules bonding read-only into Morphisum Verify"
                >
                  {/* Mint read-only bridge */}
                  <rect x="255" y="72" width="130" height="156" rx="52" fill={MORPHISUM_COLORS.mint} />

                  {/* Left Node — Plant Operations */}
                  <circle cx="155" cy="150" r="126" fill={MORPHISUM_COLORS.navy} />
                  <text
                    x="155"
                    y="126"
                    textAnchor="middle"
                    fill="#bfe6e2"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    PLANT SIDE
                  </text>
                  <text
                    x="155"
                    y="153"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="18"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Trace · Inventory
                  </text>
                  <text
                    x="155"
                    y="177"
                    textAnchor="middle"
                    fill="#e2f4f2"
                    fontSize="15"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    SOP Variations
                  </text>

                  {/* Right Node — Buyer Verification */}
                  <circle cx="485" cy="150" r="108" fill={MORPHISUM_COLORS.teal} />
                  <text
                    x="485"
                    y="132"
                    textAnchor="middle"
                    fill="#e6f7f5"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    BUYER SIDE
                  </text>
                  <text
                    x="485"
                    y="159"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="20"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Verify
                  </text>
                  <text
                    x="485"
                    y="181"
                    textAnchor="middle"
                    fill="#e6f7f5"
                    fontSize="12"
                    fontWeight="500"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Evidence Explorer
                  </text>

                  {/* Shared bond pair dots */}
                  <circle cx="294" cy="150" r="13" fill={MORPHISUM_COLORS.navy} />
                  <circle cx="346" cy="150" r="13" fill={MORPHISUM_COLORS.navy} />

                  {/* Quiet caption */}
                  <text
                    x="320"
                    y="306"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="12"
                    fontWeight="500"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    One-way read-only metadata bond · No write-back to validated systems
                  </text>
                </svg>
              </div>

              {/* Hairline-separated design principles */}
              <div className="lg:col-span-6 space-y-6">
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-[-0.02em]"
                  style={{ color: MORPHISUM_COLORS.navy }}
                >
                  Built with deliberate boundaries
                </h2>

                <div className="divide-y divide-slate-200/80 border-t border-b border-slate-200/80">
                  {DESIGN_PRINCIPLES.map((item) => (
                    <div key={item.index} className="py-5 flex gap-5 items-start">
                      <span
                        className="font-mono text-xs font-semibold tabular-nums pt-1 shrink-0"
                        style={{ color: MORPHISUM_COLORS.tealDeep }}
                      >
                        {item.index}.
                      </span>
                      <div className="space-y-1">
                        <h3
                          className="text-base font-semibold"
                          style={{ color: MORPHISUM_COLORS.navy }}
                        >
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4 — Honest Notice & Deep Navy Conversion Band */}
        <section id="notice" style={{ backgroundColor: MORPHISUM_COLORS.navy }} className="text-white">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-22 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.015em] text-white">
                Explore the full interactive prototype
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#d9e5f0]">
                All facilities, batches, reference standards, orders, inspections, auditors, and
                buyer profiles inside Morphisum are synthetic. This project is an independent
                prototype and does not represent any employer, manufacturer, or regulatory body. A
                Verify profile does not replace a buyer&apos;s own qualification or audit.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 shrink-0">
              <button
                onClick={() => onEnterApp('trace')}
                className="inline-flex items-center gap-2.5 px-7 py-3 rounded-lg text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b2545] focus-visible:ring-[#bfe6e2]"
                style={{ backgroundColor: MORPHISUM_COLORS.tealDeep }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = MORPHISUM_COLORS.teal;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = MORPHISUM_COLORS.tealDeep;
                }}
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onEnterApp('verify')}
                className="text-sm font-semibold text-[#bfe6e2] hover:text-white transition-colors underline underline-offset-4 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bfe6e2] rounded px-1 py-1"
              >
                Start with Buyer Explorer
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <MorphisumMark className="h-4 w-auto shrink-0" />
            <span className="font-bold text-sm tracking-[-0.02em]">
              <span style={{ color: MORPHISUM_COLORS.navy }}>Morph</span>
              <span style={{ color: MORPHISUM_COLORS.tealDeep }}>isum</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Independent prototype · Synthetic data only</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              onClick={() => onEnterApp('trace')}
              className="hover:text-[#0b2545] transition-colors cursor-pointer"
            >
              Trace
            </button>
            <button
              onClick={() => onEnterApp('inventory')}
              className="hover:text-[#0b2545] transition-colors cursor-pointer"
            >
              Inventory
            </button>
            <button
              onClick={() => onEnterApp('sop_impact')}
              className="hover:text-[#0b2545] transition-colors cursor-pointer"
            >
              SOP Variations
            </button>
            <button
              onClick={() => onEnterApp('verify')}
              className="hover:text-[#0b2545] transition-colors cursor-pointer"
            >
              Verify
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
