import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const MORPHISUM_COLORS = {
  navy: '#0b2545',
  teal: '#0e8f86',
  tealDeep: '#0b7a72',
  mint: '#bfe6e2',
} as const;

interface MorphisumMarkProps {
  className?: string;
}

/**
 * Static geometric logo mark matching /public/assets/aistudio/morphisum-logo_684b8001.png
 * in exact brand colors (#0b2545, #0e8f86, #bfe6e2) and proportions.
 */
export const MorphisumMark: React.FC<MorphisumMarkProps> = ({ className = 'h-7 w-auto' }) => (
  <svg
    viewBox="0 0 1000 460"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="421" y="86.5" width="252" height="287" rx="96" fill={MORPHISUM_COLORS.mint} />
    <circle cx="235" cy="230" r="214" fill={MORPHISUM_COLORS.navy} />
    <circle cx="813" cy="230" r="166.5" fill={MORPHISUM_COLORS.teal} />
    <circle cx="486" cy="230" r="34" fill={MORPHISUM_COLORS.navy} />
    <circle cx="608" cy="230" r="34" fill={MORPHISUM_COLORS.navy} />
  </svg>
);

interface MorphisumAnimatedLogoProps {
  replayKey?: number;
  size?: 'hero' | 'compact';
}

const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const WORDMARK_LEFT = 'Morph'.split('');
const WORDMARK_RIGHT = 'isum'.split('');

/**
 * Animated Morphisum lockup depicting the navy (#0b2545) and teal (#0e8f86) atoms
 * drawing smoothly together, forming their pale mint (#bfe6e2) covalent bridge with
 * a shared electron pair, followed by the Morphisum wordmark reveal.
 */
export const MorphisumAnimatedLogo: React.FC<MorphisumAnimatedLogoProps> = ({
  replayKey = 0,
  size = 'hero',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isHero = size === 'hero';

  return (
    <div
      key={replayKey}
      className="flex flex-col items-center select-none"
      role="img"
      aria-label="Morphisum logo: two atoms joining together"
    >
      {/* Animated Atomic Mark */}
      <div className={isHero ? 'w-[280px] sm:w-[360px] md:w-[410px]' : 'w-[180px]'}>
        <svg
          viewBox="-140 -40 1280 540"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto overflow-visible"
        >
          {/* Faint orbital guide arcs that gently dissolve as atoms bond */}
          {!prefersReducedMotion && (
            <>
              <motion.circle
                cx="235"
                cy="230"
                r="242"
                stroke={MORPHISUM_COLORS.navy}
                strokeWidth="1.5"
                strokeDasharray="6 10"
                initial={{ opacity: 0, x: -120, scale: 0.94 }}
                animate={{ opacity: [0, 0.14, 0], x: 0, scale: 1 }}
                transition={{ duration: 1.55, ease: EASE_SETTLE, times: [0, 0.35, 1] }}
                style={{ transformOrigin: '235px 230px', transformBox: 'view-box' }}
              />
              <motion.circle
                cx="813"
                cy="230"
                r="194"
                stroke={MORPHISUM_COLORS.teal}
                strokeWidth="1.5"
                strokeDasharray="6 10"
                initial={{ opacity: 0, x: 120, scale: 0.94 }}
                animate={{ opacity: [0, 0.18, 0], x: 0, scale: 1 }}
                transition={{ duration: 1.55, ease: EASE_SETTLE, times: [0, 0.35, 1] }}
                style={{ transformOrigin: '813px 230px', transformBox: 'view-box' }}
              />
            </>
          )}

          {/* Single subtle energy ripple ring at moment of bond formation */}
          {!prefersReducedMotion && (
            <motion.circle
              cx="547"
              cy="230"
              r="118"
              stroke={MORPHISUM_COLORS.teal}
              strokeWidth="2.5"
              fill="none"
              initial={{ opacity: 0, scale: 0.55 }}
              animate={{ opacity: [0, 0.28, 0], scale: [0.55, 1.85, 2.35] }}
              transition={{ duration: 1.1, delay: 0.98, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: '547px 230px', transformBox: 'view-box' }}
            />
          )}

          {/* Mint covalent bridge (#bfe6e2) emerging between the two atoms */}
          <motion.rect
            x="421"
            y="86.5"
            width="252"
            height="287"
            rx="96"
            fill={MORPHISUM_COLORS.mint}
            initial={prefersReducedMotion ? { opacity: 1, scaleX: 1, scaleY: 1 } : { opacity: 0, scaleX: 0.15, scaleY: 0.72 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, scaleX: 1, scaleY: 1 }
                : { opacity: 1, scaleX: 1, scaleY: [0.72, 1.04, 1] }
            }
            transition={{
              duration: 0.72,
              delay: prefersReducedMotion ? 0 : 0.74,
              ease: EASE_SETTLE,
            }}
            style={{ transformOrigin: '547px 230px', transformBox: 'view-box' }}
          />

          {/* Subtle breathing wrapper once joined */}
          <motion.g
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [1, 1.012, 1] }
            }
            transition={{
              duration: 5.5,
              delay: 2.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: '524px 230px', transformBox: 'view-box' }}
          >
            {/* Left Atom — Deep Navy (#0b2545) */}
            <motion.circle
              cx="235"
              cy="230"
              r="214"
              fill={MORPHISUM_COLORS.navy}
              initial={prefersReducedMotion ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -135, scale: 0.9 }}
              animate={
                prefersReducedMotion
                  ? { opacity: 1, x: 0, scale: 1 }
                  : { opacity: 1, x: 0, scale: 1 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      opacity: { duration: 0.32, ease: 'easeOut' },
                      x: { type: 'spring', stiffness: 78, damping: 16, mass: 1.05, delay: 0.12 },
                      scale: { duration: 0.75, delay: 0.1, ease: EASE_SETTLE },
                    }
              }
              style={{ transformOrigin: '235px 230px', transformBox: 'view-box' }}
            />

            {/* Right Atom — Brand Teal (#0e8f86) */}
            <motion.circle
              cx="813"
              cy="230"
              r="166.5"
              fill={MORPHISUM_COLORS.teal}
              initial={prefersReducedMotion ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: 135, scale: 0.9 }}
              animate={
                prefersReducedMotion
                  ? { opacity: 1, x: 0, scale: 1 }
                  : { opacity: 1, x: 0, scale: 1 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      opacity: { duration: 0.32, ease: 'easeOut' },
                      x: { type: 'spring', stiffness: 78, damping: 16, mass: 1.05, delay: 0.12 },
                      scale: { duration: 0.75, delay: 0.1, ease: EASE_SETTLE },
                    }
              }
              style={{ transformOrigin: '813px 230px', transformBox: 'view-box' }}
            />

            {/* Shared Electron Pair — Left Dot (#0b2545) */}
            <motion.g
              animate={
                prefersReducedMotion
                  ? undefined
                  : { x: [0, 3.5, 0] }
              }
              transition={{
                duration: 4.4,
                delay: 2.3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <motion.circle
                cx="486"
                cy="230"
                r="34"
                fill={MORPHISUM_COLORS.navy}
                initial={prefersReducedMotion ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -72, scale: 0.5 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{
                  duration: 0.58,
                  delay: prefersReducedMotion ? 0 : 0.9,
                  ease: EASE_SETTLE,
                }}
                style={{ transformOrigin: '486px 230px', transformBox: 'view-box' }}
              />
            </motion.g>

            {/* Shared Electron Pair — Right Dot (#0b2545) */}
            <motion.g
              animate={
                prefersReducedMotion
                  ? undefined
                  : { x: [0, -3.5, 0] }
              }
              transition={{
                duration: 4.4,
                delay: 2.3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <motion.circle
                cx="608"
                cy="230"
                r="34"
                fill={MORPHISUM_COLORS.navy}
                initial={prefersReducedMotion ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: 72, scale: 0.5 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{
                  duration: 0.58,
                  delay: prefersReducedMotion ? 0 : 0.9,
                  ease: EASE_SETTLE,
                }}
                style={{ transformOrigin: '608px 230px', transformBox: 'view-box' }}
              />
            </motion.g>
          </motion.g>
        </svg>
      </div>

      {/* Animated Wordmark: "Morph" (#0b2545) + "isum" (#0b7a72) */}
      <div
        className={`flex items-baseline justify-center font-extrabold tracking-[-0.035em] leading-none -mt-1 sm:-mt-2 ${
          isHero
            ? 'text-[3.25rem] sm:text-[4.5rem] md:text-[5.25rem]'
            : 'text-3xl'
        }`}
      >
        <span style={{ color: MORPHISUM_COLORS.navy }} className="inline-flex">
          {WORDMARK_LEFT.map((char, idx) => (
            <motion.span
              key={`l-${idx}`}
              className="inline-block"
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.52,
                delay: prefersReducedMotion ? 0 : 1.18 + idx * 0.045,
                ease: EASE_SETTLE,
              }}
            >
              {char}
            </motion.span>
          ))}
        </span>
        <span style={{ color: MORPHISUM_COLORS.tealDeep }} className="inline-flex">
          {WORDMARK_RIGHT.map((char, idx) => (
            <motion.span
              key={`r-${idx}`}
              className="inline-block"
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.52,
                delay: prefersReducedMotion ? 0 : 1.42 + idx * 0.045,
                ease: EASE_SETTLE,
              }}
            >
              {char}
            </motion.span>
          ))}
        </span>
      </div>
    </div>
  );
};
