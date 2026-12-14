import { useMemo } from 'react'
import { CHRISTMAS } from '../utils/season'

/*
 * The Christmas dress of the site (see utils/season.ts): drawings and snow, all of them quiet
 * decoration that never takes a click. Each piece renders nothing out of season.
 */

const RED = '#D62B35'
const RED_DARK = '#A91D27'
const SNOW = '#FFFFFF'
const SNOW_SHADE = '#DCE3EC'

/** A Santa hat, its brim at the bottom left: put it on a corner. */
export const SantaHat = ({ className = '', title }: { className?: string; title?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 40 32" className={`pointer-events-none ${className}`} aria-hidden={!title} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d="M7 23C8 13 15 5 24 5c6 0 10 4 10 10h-3c-1-4-4-5-6-3 2 3 4 7 5 11z" fill={RED} />
      <path d="M24 5c6 0 10 4 10 10h-3c-1-4-4-5-6-3-2-3-3-5-1-7z" fill={RED_DARK} opacity="0.55" />
      <rect x="4" y="20" width="29" height="8" rx="4" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="1" />
      <circle cx="33" cy="16.5" r="4" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="1" />
    </svg>
  ) : null

/** A Christmas tree, with its star, baubles and a white garland. */
export const ChristmasTree = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 120 160" className={`pointer-events-none ${className}`} aria-hidden>
      <rect x="52" y="132" width="16" height="20" rx="2" fill="#7A4A2A" />
      <path d="M60 18 96 70H78l26 34H82l28 32H10l28-32H16l26-34H24z" fill="#1E7A3B" />
      <path d="M60 18 96 70H78l26 34H82l28 32H60z" fill="#17652F" />
      <path d="M33 66c16 8 38 8 52-2M24 100c22 10 52 10 72-2M18 130c26 9 60 9 84-2" fill="none" stroke={SNOW} strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      {[
        [44, 58, RED],
        [72, 54, SNOW],
        [38, 92, SNOW],
        [64, 84, RED],
        [86, 96, RED],
        [30, 122, RED],
        [58, 118, SNOW],
        [90, 124, SNOW],
        [74, 112, '#F2B630'],
        [48, 104, '#F2B630'],
      ].map(([x, y, fill], i) => (
        <circle key={i} cx={x as number} cy={y as number} r="4.5" fill={fill as string} stroke="rgba(0,0,0,0.12)" />
      ))}
      <path d="m60 4 4 9 10 1-7.5 6.5 2.5 10-9-5.5-9 5.5 2.5-10L46 14l10-1z" fill="#F7C531" stroke="#E0A812" strokeWidth="1" />
    </svg>
  ) : null

/** A snowman with a red scarf and a top hat. */
export const Snowman = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 -14 100 154" className={`pointer-events-none ${className}`} aria-hidden>
      <path d="M22 78 4 66M78 78l18-12" stroke="#7A4A2A" strokeWidth="3" strokeLinecap="round" />
      <path d="m8 68-5-7M92 68l6-6" stroke="#7A4A2A" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="50" cy="104" r="32" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="2" />
      <circle cx="50" cy="62" r="23" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="2" />
      <circle cx="50" cy="30" r="17" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="2" />
      <rect x="34" y="4" width="32" height="6" rx="2" fill="#1F2329" />
      <rect x="39" y="-12" width="22" height="18" rx="2" fill="#1F2329" />
      <rect x="39" y="0" width="22" height="4" fill={RED} />
      <circle cx="44" cy="27" r="2.2" fill="#1F2329" />
      <circle cx="56" cy="27" r="2.2" fill="#1F2329" />
      <path d="M50 31 64 35 50 35z" fill="#F08A24" />
      <path d="M43 38c4 3 10 3 14 0" stroke="#1F2329" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M30 44c12 7 28 7 40 0v7c-12 6-28 6-40 0z" fill={RED} />
      <path d="M60 49v18l8-2-2-16z" fill={RED_DARK} />
      {[56, 66, 92, 104, 116].map((y, i) => (
        <circle key={i} cx="50" cy={y} r="2.6" fill={i < 2 ? '#1F2329' : RED} />
      ))}
    </svg>
  ) : null

/** Santa Claus: his face, beard and hat. */
export const SantaClaus = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 110 120" className={`pointer-events-none ${className}`} aria-hidden>
      <path d="M20 52C24 22 44 8 64 10c16 2 28 14 30 30h-8c-4-8-12-10-16-6l2 18z" fill={RED} />
      <circle cx="94" cy="44" r="8" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="1.5" />
      <circle cx="56" cy="66" r="26" fill="#F6D2B4" />
      <path d="M28 72c0 30 14 44 28 44s28-14 28-44c-6 8-14 12-28 12s-22-4-28-12z" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="1.5" />
      <path d="M36 80c6-6 14-6 20-2 6-4 14-4 20 2-6 4-14 4-20 0-6 4-14 4-20 0z" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="1.2" />
      <circle cx="56" cy="74" r="5" fill="#E8717A" />
      <circle cx="46" cy="64" r="2.6" fill="#1F2329" />
      <circle cx="66" cy="64" r="2.6" fill="#1F2329" />
      <circle cx="40" cy="74" r="4" fill="#F4A6A6" opacity="0.6" />
      <circle cx="72" cy="74" r="4" fill="#F4A6A6" opacity="0.6" />
      <path d="M40 58c3-2 7-2 9 0M63 58c3-2 7-2 9 0" stroke={SNOW} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="22" y="44" width="68" height="13" rx="6.5" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="1.5" />
    </svg>
  ) : null

/** A wrapped present with a red ribbon. */
export const Present = ({ className = '', box = SNOW }: { className?: string; box?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 60 60" className={`pointer-events-none ${className}`} aria-hidden>
      <rect x="8" y="24" width="44" height="32" rx="3" fill={box} stroke={SNOW_SHADE} strokeWidth="1.5" />
      <rect x="4" y="16" width="52" height="11" rx="3" fill={box} stroke={SNOW_SHADE} strokeWidth="1.5" />
      <rect x="26" y="16" width="8" height="40" fill={RED} />
      <path d="M30 16c-6-10-18-10-16-2 1 4 10 3 16 2zm0 0c6-10 18-10 16-2-1 4-10 3-16 2z" fill={RED} stroke={RED_DARK} strokeWidth="1" />
    </svg>
  ) : null

/** A string of fairy lights, hung under a bar: red, white and gold, twinkling. */
export const FairyLights = ({ className = '' }: { className?: string }) => {
  if (!CHRISTMAS) return null
  const colours = [RED, '#FFF6D8', '#F2B630', '#FFFFFF', '#2E9E52']
  return (
    <div className={`fairy-lights pointer-events-none absolute inset-x-0 flex h-3.5 justify-around overflow-hidden ${className}`} aria-hidden>
      {Array.from({ length: 48 }, (_, i) => (
        <span key={i} className="fairy-bulb" style={{ background: colours[i % colours.length], color: colours[i % colours.length], animationDelay: `${(i % 7) * 0.35}s` }} />
      ))}
    </div>
  )
}

/** Snow falling, gently, over whatever is behind; quieter (fewer, smaller flakes) on the desk. */
export const Snowfall = ({ amount = 40, className = '' }: { amount?: number; className?: string }) => {
  const flakes = useMemo(() => {
    // A fixed pseudo-random sequence: the same snow on every visit, no flicker on re-render.
    let seed = 7
    const next = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    return Array.from({ length: amount }, (_, i) => ({
      left: next() * 100,
      size: 7 + next() * 11,
      duration: 9 + next() * 12,
      delay: -next() * 20,
      sway: 10 + next() * 40,
      red: i % 6 === 0,
      glyph: i % 3 === 0 ? '•' : '❄',
    }))
  }, [amount])
  if (!CHRISTMAS) return null
  return (
    <div className={`pointer-events-none inset-0 overflow-hidden ${className || 'absolute'}`} aria-hidden>
      {flakes.map((f, i) => (
        <span
          key={i}
          className={`snowflake ${f.red ? 'is-red' : ''}`}
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            ['--sway' as string]: `${f.sway}px`,
          }}
        >
          {f.glyph}
        </span>
      ))}
    </div>
  )
}

/** Snow lying at the foot of the start screen. */
export const SnowBank = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 1200 80" preserveAspectRatio="none" className={`snow-bank pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full ${className}`} aria-hidden>
      <path d="M0 40c80-22 160-26 240-8s170 22 260 0 190-28 290-6 160 26 230 8 130-24 180-14v60H0z" />
    </svg>
  ) : null

/** The wish under the author's credit. */
export const MerryChristmas = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <p className={`select-none font-semibold tracking-[-0.01em] text-accent ${className}`}>
      <span aria-hidden>🎄 </span>¡Feliz Navidad!<span aria-hidden> 🎅</span>
    </p>
  ) : null
