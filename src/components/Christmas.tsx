import { CHRISTMAS } from '../utils/season'

/*
 * The Christmas dress of the site (see utils/season.ts): drawings, a garland, lit letters and
 * snowflakes, all of it still decoration that never takes a click and never covers a sheet. Each
 * piece renders nothing out of season. Drawings carry a dark outline, so they read on any desk.
 */

const RED = '#D62B35'
const RED_DARK = '#9E1620'
const SNOW = '#FFFFFF'
const LINE = '#1F2329'
const GOLD = '#F2B630'

/** A Santa hat, its brim at the bottom: put it on a corner. */
const HatShape = () => (
  <>
    <path d="M7 23C8 13 15 5 24 5c6 0 10 4 10 10h-3c-1-4-4-5-6-3 2 3 4 7 5 11z" fill={RED} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M24 6.5c5 .3 8 3.5 8.4 7.6h-1.2c-1-3.3-3.8-4.3-6-2.6-1.4-2.2-2.2-3.4-1.2-5z" fill={RED_DARK} opacity="0.45" />
    <rect x="4" y="20" width="29" height="8.5" rx="4.25" fill={SNOW} stroke={LINE} strokeWidth="1.6" />
    <circle cx="33" cy="16.5" r="4.2" fill={SNOW} stroke={LINE} strokeWidth="1.6" />
  </>
)

export const SantaHat = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 40 32" overflow="visible" className={`pointer-events-none ${className}`} aria-hidden>
      <HatShape />
    </svg>
  ) : null

/**
 * The Christmas logo: the set square with a Santa hat pulled down over its top corner, so that
 * only the middle and the foot of the square show under it.
 */
export const ChristmasLogo = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" overflow="visible" aria-hidden className="text-accent">
    <path d="M7 25V7l18 18z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M11 21v-6l6 6z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <svg x="0" y="-4.5" width="21" height="16.8" viewBox="0 0 40 32" overflow="visible">
      <HatShape />
    </svg>
  </svg>
)

/** A Christmas tree, with its star, baubles and a white garland. */
export const ChristmasTree = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 120 160" className={`pointer-events-none ${className}`} aria-hidden>
      <rect x="52" y="132" width="16" height="20" rx="2" fill="#7A4A2A" stroke={LINE} strokeWidth="2" />
      <path d="M60 18 96 70H78l26 34H82l28 32H10l28-32H16l26-34H24z" fill="#1E7A3B" stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M60 22 93 70H78l24 34H82l26 30H60z" fill="#17652F" />
      <path d="M33 66c16 8 38 8 52-2M24 100c22 10 52 10 72-2M18 130c26 9 60 9 84-2" fill="none" stroke={SNOW} strokeWidth="3" strokeLinecap="round" opacity="0.92" />
      {[
        [44, 58, RED],
        [72, 54, SNOW],
        [38, 92, SNOW],
        [64, 84, RED],
        [86, 96, RED],
        [30, 122, RED],
        [58, 118, SNOW],
        [90, 124, SNOW],
        [74, 112, GOLD],
        [48, 104, GOLD],
      ].map(([x, y, fill], i) => (
        <circle key={i} cx={x as number} cy={y as number} r="4.8" fill={fill as string} stroke={LINE} strokeWidth="1.4" />
      ))}
      <path d="m60 3 4 9 10 1-7.5 6.5 2.5 10-9-5.5-9 5.5 2.5-10L46 13l10-1z" fill="#F7C531" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ) : null

/** A snowman with a red scarf and a top hat. */
export const Snowman = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 -14 100 154" className={`pointer-events-none ${className}`} aria-hidden>
      <path d="M22 78 4 66M78 78l18-12m-88 2-5-7m89 7 6-6" stroke="#6B3E22" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="104" r="32" fill={SNOW} stroke={LINE} strokeWidth="2.2" />
      <circle cx="50" cy="62" r="23" fill={SNOW} stroke={LINE} strokeWidth="2.2" />
      <circle cx="50" cy="30" r="17" fill={SNOW} stroke={LINE} strokeWidth="2.2" />
      <rect x="34" y="4" width="32" height="6" rx="2" fill={LINE} />
      <rect x="39" y="-12" width="22" height="18" rx="2" fill={LINE} />
      <rect x="39" y="0" width="22" height="4" fill={RED} />
      <circle cx="44" cy="27" r="2.2" fill={LINE} />
      <circle cx="56" cy="27" r="2.2" fill={LINE} />
      <path d="M50 31 64 35 50 35z" fill="#F08A24" stroke={LINE} strokeWidth="1" strokeLinejoin="round" />
      <path d="M43 38c4 3 10 3 14 0" stroke={LINE} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M30 44c12 7 28 7 40 0v7c-12 6-28 6-40 0z" fill={RED} stroke={LINE} strokeWidth="1.4" />
      <path d="M60 49v18l8-2-2-16z" fill={RED_DARK} stroke={LINE} strokeWidth="1.2" />
      {[56, 66, 92, 104, 116].map((y, i) => (
        <circle key={i} cx="50" cy={y} r="2.6" fill={i < 2 ? LINE : RED} />
      ))}
    </svg>
  ) : null

/** Santa Claus: his face, beard and hat. */
export const SantaClaus = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 110 120" className={`pointer-events-none ${className}`} aria-hidden>
      <path d="M20 52C24 22 44 8 64 10c16 2 28 14 30 30h-8c-4-8-12-10-16-6l2 18z" fill={RED} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="94" cy="44" r="8" fill={SNOW} stroke={LINE} strokeWidth="2" />
      <circle cx="56" cy="66" r="26" fill="#F6D2B4" stroke={LINE} strokeWidth="2" />
      <path d="M28 72c0 30 14 44 28 44s28-14 28-44c-6 8-14 12-28 12s-22-4-28-12z" fill={SNOW} stroke={LINE} strokeWidth="2" />
      <path d="M36 80c6-6 14-6 20-2 6-4 14-4 20 2-6 4-14 4-20 0-6 4-14 4-20 0z" fill={SNOW} stroke={LINE} strokeWidth="1.6" />
      <circle cx="56" cy="74" r="5" fill="#E8717A" stroke={LINE} strokeWidth="1.2" />
      <circle cx="46" cy="64" r="2.6" fill={LINE} />
      <circle cx="66" cy="64" r="2.6" fill={LINE} />
      <circle cx="40" cy="74" r="4" fill="#F4A6A6" opacity="0.6" />
      <circle cx="72" cy="74" r="4" fill="#F4A6A6" opacity="0.6" />
      <rect x="22" y="44" width="68" height="13" rx="6.5" fill={SNOW} stroke={LINE} strokeWidth="2" />
    </svg>
  ) : null

/** A wrapped present with a ribbon. */
export const Present = ({ className = '', box = SNOW, ribbon = RED }: { className?: string; box?: string; ribbon?: string }) =>
  CHRISTMAS ? (
    <svg viewBox="0 0 60 60" className={`pointer-events-none ${className}`} aria-hidden>
      <rect x="8" y="24" width="44" height="32" rx="3" fill={box} stroke={LINE} strokeWidth="2" />
      <rect x="4" y="16" width="52" height="11" rx="3" fill={box} stroke={LINE} strokeWidth="2" />
      <rect x="26" y="16" width="8" height="40" fill={ribbon} stroke={LINE} strokeWidth="1.4" />
      <path d="M30 16c-6-10-18-10-16-2 1 4 10 3 16 2zm0 0c6-10 18-10 16-2-1 4-10 3-16 2z" fill={ribbon} stroke={LINE} strokeWidth="1.6" />
    </svg>
  ) : null

const FLAKE_ARM = 'M0-10V10M-2.6-7.2 0-5l2.6-2.2M-2.6 7.2 0 5l2.6 2.2M-1.8-3.4 0-2l1.8-1.4M-1.8 3.4 0 2l1.8 1.4'

/** A snow crystal: six arms with their branches, outlined so a white one shows on a light desk. */
const Flake = ({ size, red, rotate = 0 }: { size: number; red?: boolean; rotate?: number }) => (
  <svg viewBox="-12 -12 24 24" width={size} height={size} className={`xmas-flake ${red ? 'is-red' : ''}`} style={{ rotate: `${rotate}deg` }} aria-hidden>
    {[0, 60, 120].map((a) => (
      <path key={`e${a}`} d={FLAKE_ARM} transform={`rotate(${a})`} className="flake-edge" />
    ))}
    {[0, 60, 120].map((a) => (
      <path key={`b${a}`} d={FLAKE_ARM} transform={`rotate(${a})`} className="flake-body" />
    ))}
  </svg>
)

/** Where the still snowflakes lie: in the gaps at the sides, away from what is used. */
const FLAKES: { x: number; y: number; size: number; red?: boolean; rotate?: number }[] = [
  { x: 4, y: 22, size: 34, rotate: 10 },
  { x: 12, y: 36, size: 18, red: true },
  { x: 5, y: 52, size: 26, rotate: 25 },
  { x: 16, y: 62, size: 14 },
  { x: 3, y: 70, size: 20, red: true, rotate: 40 },
  { x: 21, y: 20, size: 16, red: true },
  { x: 95, y: 22, size: 30, red: true, rotate: 15 },
  { x: 86, y: 32, size: 16 },
  { x: 96, y: 46, size: 22, rotate: 30 },
  { x: 89, y: 58, size: 32, red: true },
  { x: 96, y: 68, size: 15 },
  { x: 80, y: 18, size: 20, rotate: 5 },
]

/** Still snowflakes in the gaps of a screen. */
export const Snowflakes = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {FLAKES.map((f, i) => (
        <span key={i} className="absolute" style={{ left: `${f.x}%`, top: `${f.y}%`, translate: '-50% -50%' }}>
          <Flake size={f.size} red={f.red} rotate={f.rotate} />
        </span>
      ))}
    </div>
  ) : null

/** A pine garland hung in swags, with baubles, bows and bulbs, across the top of a screen (see index.css). */
export const Garland = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? <div className={`xmas-garland pointer-events-none absolute inset-x-0 top-0 ${className}`} aria-hidden /> : null

/** Words as Christmas lights: each letter a bulb, red, white or gold, glowing in turn. */
export const LightLetters = ({ text, className = '' }: { text: string; className?: string }) => {
  let n = 0
  return (
    <span className={`light-letters ${className}`} aria-label={text} role="img">
      {[...text].map((ch, i) =>
        ch === ' ' ? (
          <span key={i}> </span>
        ) : (
          <span key={i} className={`light-letter c${n % 3}`} style={{ animationDelay: `${(n++ % 5) * 0.4}s` }} aria-hidden>
            {ch}
          </span>
        ),
      )}
    </span>
  )
}

/** Words striped as a candy cane: the letters red and white in turn. */
export const CandyText = ({ text }: { text: string }) => {
  let n = 0
  return (
    <span className="candy-text" aria-label={text} role="img">
      {[...text].map((ch, i) =>
        ch === ' ' ? (
          <span key={i}> </span>
        ) : (
          <span key={i} className={n++ % 2 ? 'candy-white' : 'candy-red'} aria-hidden>
            {ch}
          </span>
        ),
      )}
    </span>
  )
}

/** The lit sign of the start screen. */
export const MerryChristmas = ({ className = '' }: { className?: string }) =>
  CHRISTMAS ? <LightLetters text="¡Feliz Navidad!" className={className} /> : null

/** The desk dressed for Christmas, behind the sheets: the garland and a few snowflakes in its margins. */
export const DeskChristmas = () =>
  CHRISTMAS ? (
    <>
      <Garland />
      <Snowflakes />
    </>
  ) : null
