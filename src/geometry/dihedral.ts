import { appStore } from '../state/appStore'
import type { Shape, Vec } from '../types'
import { mmToPt } from './units'
import { add, dot, length, scale, sub } from './vec'

/*
 * Dihedral (sistema diédrico): the ground line (línea de tierra, LT) and its two marks, the side
 * of it each projection lies on, and the names of projections. On paper the vertical projection
 * (P'') lies above the LT and the horizontal one (P') below it.
 */

/** Marks of the ground line: short strokes under it, set back from each end. */
const TICK_LENGTH = mmToPt(6)
const TICK_GAP = mmToPt(1.6)
const TICK_INSET = mmToPt(2.5)

/** Unit vector along a b. */
export const along = (a: Vec, b: Vec): Vec => {
  const d = sub(b, a)
  const l = length(d)
  return l === 0 ? { x: 1, y: 0 } : scale(d, 1 / l)
}

/** Unit normal of the line a b pointing down the paper: towards the horizontal projections. */
export const downward = (a: Vec, b: Vec): Vec => {
  const d = along(a, b)
  const n = { x: -d.y, y: d.x }
  return n.y < 0 || (n.y === 0 && n.x < 0) ? scale(n, -1) : n
}

/**
 * The two marks of a ground line from a to b: under it, near each end. Drawn from its ends, so
 * they follow it when it is lengthened or moved. Short lines get shorter marks.
 */
export const groundTicks = (a: Vec, b: Vec): [Vec, Vec][] => {
  const d = along(a, b)
  const n = downward(a, b)
  const total = length(sub(b, a))
  const len = Math.min(TICK_LENGTH, total / 4)
  const inset = Math.min(TICK_INSET, total / 10)
  const under = scale(n, TICK_GAP)
  return [
    [add(add(a, scale(d, inset)), under), add(add(a, scale(d, inset + len)), under)],
    [add(add(b, scale(d, -inset)), under), add(add(b, scale(d, -inset - len)), under)],
  ]
}

export const groundTicksPath = (a: Vec, b: Vec) =>
  groundTicks(a, b)
    .map(([p, q]) => `M${p.x} ${p.y}L${q.x} ${q.y}`)
    .join('')

export type GroundLine = Shape & { kind: 'segment'; a: Vec; b: Vec }
export const isGroundLine = (s: Shape): s is GroundLine => s.kind === 'segment' && s.groundLine === true

/** The ground line nearest to p among the given ones (all in the same coordinates as p). */
export const nearestGroundLine = (lines: readonly GroundLine[], p: Vec): GroundLine | null => {
  let best: GroundLine | null = null
  let bestDistance = Infinity
  for (const g of lines) {
    const dist = Math.abs(dot(sub(p, g.a), downward(g.a, g.b)))
    if (dist < bestDistance) {
      best = g
      bestDistance = dist
    }
  }
  return best
}

/** Which side of the ground line p is on: above (vertical projection), below (horizontal) or on it. */
export const sideOf = (g: { a: Vec; b: Vec }, p: Vec, tolerance: number): 'above' | 'below' | 'on' => {
  const off = dot(sub(p, g.a), downward(g.a, g.b))
  return Math.abs(off) <= tolerance ? 'on' : off < 0 ? 'above' : 'below'
}

/** How projections are marked: with primes (A'' above, A' below) or numbers (A₂ above, A₁ below). */
export type Notation = 'comillas' | 'numeros'

const marks = (notation: Notation) => (notation === 'numeros' ? { above: '₂', below: '₁' } : { above: "''", below: "'" })

/** A projection's name: A'' (or A₂) above the ground line, A' (A₁) below it, A' = A'' on it. */
export const projectionName = (base: string, side: 'above' | 'below' | 'on', notation: Notation = appStore.get().notation) => {
  const m = marks(notation)
  return side === 'above' ? base + m.above : side === 'below' ? base + m.below : `${base}${m.below}=${base}${m.above}`
}

/** A name without its marks: A'' → A, A₁ → A. */
export const baseName = (name: string) => name.replace(/[=≡].*$/, '').replace(/['₁₂]+$/, '')

/** A name rewritten in the other notation: A'' ↔ A₂, A' ↔ A₁ (also inside α₁, A'=A''). */
export const convertName = (name: string, to: Notation) =>
  to === 'numeros' ? name.replace(/''/g, '₂').replace(/'/g, '₁') : name.replace(/₂/g, "''").replace(/₁/g, "'")

/** Greek letters for naming planes (α, β, γ…), and the marks that go with their traces. */
export const GREEK = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'π', 'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω']
export const NAME_MARKS = ["'", "''", '₁', '₂']
