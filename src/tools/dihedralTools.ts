import { baseName, convertName, downward, groundTicks, isGroundLine, nearestGroundLine, projectionName, type GroundLine, type Notation } from '../geometry/dihedral'
import { lineLineIntersection } from '../geometry/intersections'
import { outlineOf } from '../geometry/shapes'
import { distance, segment } from '../geometry/primitives'
import type { SnapResult } from '../geometry/snapping'
import { mmToPt } from '../geometry/units'
import { add, dot, scale, sub } from '../geometry/vec'
import { LAYER_PENCIL } from '../canvas/style'
import { appStore, NOTATION_KEY } from '../state/appStore'
import { documentActions, documentStore } from '../state/documentStore'
import type { Shape, Vec } from '../types'
import { newId } from '../utils/id'
import { segmentOverlays, snapOverlay } from './overlays'
import type { Overlay, Tool, ToolApi } from './types'

/*
 * The tools of dihedral mode: the ground line, and reference lines across it.
 */

/** The ground line is drawn firm: on the result layer, 0.5 HB, as on a sheet done by hand. */
const GROUND_PENCIL = { width: 0.5, hardness: 'HB' } as const
/** How far from the edges of the sheet an automatic ground line, or a reference line, stops. */
const MARGIN = mmToPt(12)

/** Adds a ground line from a to b (desk coordinates), in one undo step. */
const addGroundLine = (api: ToolApi, a: Vec, b: Vec) => {
  documentActions.beginGesture()
  const ids = api.create([segment(a, b)])
  documentActions.update(ids, (s) => ({ ...s, groundLine: true, layer: 'resultado', pencil: { ...GROUND_PENCIL } }))
  documentActions.endGesture()
}

/** The ground lines on the desk, in desk coordinates. */
const groundLines = (api: ToolApi) => api.shapes.filter(isGroundLine) as GroundLine[]

/**
 * A ground line across the sheet in view, from margin to margin at mid height, ready to work on.
 * Needs the desk's tools, so it is reached through the open ground-line tool.
 */
let lastApi: ToolApi | null = null
export const placeAutomaticGroundLine = () => {
  const api = lastApi
  const { pageRects, page } = appStore.get()
  const r = pageRects[page]
  if (!api || !r) return
  const y = r.y + r.h / 2
  addGroundLine(api, { x: r.x + MARGIN, y }, { x: r.x + r.w - MARGIN, y })
}

/**
 * Línea de tierra: two clicks, level by default (with Alt, at any angle). It is drawn with its
 * two marks under it, which follow it when it is lengthened.
 */
export const createGroundLineTool = (): Tool => {
  let start: Vec | null = null
  let cursor: Vec | null = null
  let snap: SnapResult | null = null
  let free = false

  const endFor = (p: Vec) => (!start || free ? p : { x: p.x, y: start.y })

  return {
    down(e, api) {
      lastApi = api
      free = e.alt
      snap = api.snap(e.world)
      if (!start) {
        start = snap.p
        return
      }
      const end = endFor(snap.p)
      if (distance(start, end) < api.px(4)) return
      addGroundLine(api, start, end)
      start = null
    },
    move(e, api) {
      lastApi = api
      free = e.alt
      snap = api.snap(e.world)
      cursor = start ? endFor(snap.p) : snap.p
    },
    up() {},
    cancel() {
      const had = start !== null
      start = null
      return had
    },
    overlays(api) {
      lastApi = api
      if (!start || !cursor || distance(start, cursor) < api.px(4)) return snapOverlay(snap)
      const ticks: Overlay[] = groundTicks(start, cursor).map(([p, q]) => ({ kind: 'ghost', geom: segment(p, q) }))
      return [...segmentOverlays(start, cursor, api), ...ticks, ...snapOverlay(snap)]
    },
    hint() {
      return start
        ? 'Clic para acabar la línea de tierra · sale horizontal; con Alt, en cualquier ángulo'
        : 'Línea de tierra: clic en un extremo · o pulsa «Trazar automática» abajo'
    },
  }
}

/** Where the line through p with direction d leaves the rectangle r (inset by the margin), both ways. */
const acrossSheet = (p: Vec, d: Vec, r: { x: number; y: number; w: number; h: number }): [Vec, Vec] => {
  const x0 = r.x + MARGIN
  const x1 = r.x + r.w - MARGIN
  const y0 = r.y + MARGIN
  const y1 = r.y + r.h - MARGIN
  let tMin = -Infinity
  let tMax = Infinity
  for (const [pc, dc, lo, hi] of [
    [p.x, d.x, x0, x1],
    [p.y, d.y, y0, y1],
  ] as const) {
    if (Math.abs(dc) < 1e-9) continue
    const a = (lo - pc) / dc
    const b = (hi - pc) / dc
    tMin = Math.max(tMin, Math.min(a, b))
    tMax = Math.min(tMax, Math.max(a, b))
  }
  return [add(p, scale(d, tMin)), add(p, scale(d, tMax))]
}

/**
 * Línea de referencia: a click on a point draws the thin line through it at right angles to the
 * ground line, across the whole sheet, to carry it to the other projection. On the construction layer.
 */
export const createReferralTool = (): Tool => {
  let cursor: Vec | null = null
  let snap: SnapResult | null = null

  const lineAt = (p: Vec, api: ToolApi): [Vec, Vec] | null => {
    const g = nearestGroundLine(groundLines(api), p)
    const r = appStore.get().pageRects[api.pageAt(p)]
    if (!g || !r) return null
    return acrossSheet(p, downward(g.a, g.b), r)
  }

  return {
    down(e, api) {
      snap = api.snap(e.world)
      const ends = lineAt(snap.p, api)
      if (!ends) return
      documentActions.beginGesture()
      const ids = api.create([segment(ends[0], ends[1])])
      documentActions.update(ids, (s) => ({ ...s, layer: 'construccion', pencil: { ...LAYER_PENCIL.construccion } }))
      documentActions.endGesture()
    },
    move(e, api) {
      snap = api.snap(e.world)
      cursor = snap.p
    },
    up() {},
    cancel() {
      return false
    },
    overlays(api) {
      if (!cursor) return []
      const ends = lineAt(cursor, api)
      return [...(ends ? [{ kind: 'ghost' as const, geom: segment(ends[0], ends[1]), faint: true }] : []), ...snapOverlay(snap)]
    },
    hint() {
      return 'Línea de referencia: clic en un punto para trazar la perpendicular a la línea de tierra por él, de lado a lado de la hoja'
    },
  }
}

/**
 * Switches how projections are named, A'' / A' or A₂ / A₁, and rewrites every name already on
 * the desk to match (in one undo step). Remembered on this browser.
 */
export const setNotation = (notation: Notation) => {
  if (appStore.get().notation === notation) return
  try {
    localStorage.setItem(NOTATION_KEY, notation)
  } catch {
    /* remembered until the page is closed */
  }
  appStore.set({ notation })
  const named = documentStore.get().shapes.filter((s) => s.name && convertName(s.name, notation) !== s.name)
  if (named.length) documentActions.update(named.map((s) => s.id), (s) => ({ ...s, name: convertName(s.name!, notation) }))
}

/** A point on the infinite line a b where the line through p with direction d meets it. */
const meet = (a: Vec, b: Vec, p: Vec, d: Vec) => lineLineIntersection(a, b, p, add(p, d))?.p ?? null

/**
 * The traces of a line from its two projections: H where r'' meets the ground line, carried
 * down to r'; V where r' meets it, carried up to r''. Each pair is named and joined by a thin
 * reference line. Traces off the sheet, or of a line parallel to the ground line, are left out.
 */
export const addTraces = (api: ToolApi, ground: GroundLine, upper: { a: Vec; b: Vec }, lower: { a: Vec; b: Vec }, line: string) => {
  const n = downward(ground.a, ground.b)
  const page = api.pageAt(upper.a)
  const r = appStore.get().pageRects[page]
  const inside = (p: Vec | null): p is Vec => !!p && !!r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h
  const taken = new Set(api.shapes.filter((s) => s.page === page && s.name).map((s) => baseName(s.name!)))
  const free = (letter: string) => (taken.has(letter) ? `${letter}${line}` : letter)
  const pairs: { base: string; onLt: Vec | null; other: Vec | null; otherSide: 'above' | 'below' }[] = []
  const h2 = meet(ground.a, ground.b, upper.a, sub(upper.b, upper.a))
  pairs.push({ base: free('H'), onLt: h2, other: h2 && meet(lower.a, lower.b, h2, n), otherSide: 'below' })
  const v1 = meet(ground.a, ground.b, lower.a, sub(lower.b, lower.a))
  pairs.push({ base: free('V'), onLt: v1, other: v1 && meet(upper.a, upper.b, v1, n), otherSide: 'above' })
  for (const t of pairs) {
    if (!inside(t.onLt) || !inside(t.other)) continue
    const ltSide = t.otherSide === 'below' ? 'above' : 'below'
    api.create([
      { kind: 'point', p: t.onLt, name: projectionName(t.base, ltSide) },
      { kind: 'point', p: t.other, name: projectionName(t.base, t.otherSide) },
    ])
    if (distance(t.onLt, t.other) > api.px(1)) {
      const ids = api.create([segment(t.onLt, t.other)])
      documentActions.update(ids, (s) => ({ ...s, layer: 'construccion', pencil: { ...LAYER_PENCIL.construccion } }))
    }
  }
}

/**
 * Vista / oculta: a click on a stroke switches it between seen (continuous) and hidden (dashed).
 * Dragging across several switches each of them once. A line that crosses the ground line is
 * first cut there, so only the part clicked, above or below it, changes.
 */
export const createHiddenTool = (): Tool => {
  let hover: Shape | null = null
  let dragging = false
  let done = new Set<string>()

  const toggle = (t: Shape): Shape => ({ ...t, pencil: { ...t.pencil, dashed: !t.pencil.dashed, dashDot: false } })

  /** Where along s (0…1) it crosses a ground line of its sheet, if it does, away from its ends. */
  const crossing = (s: Shape, api: ToolApi) => {
    if (s.kind !== 'segment') return null
    for (const g of groundLines(api)) {
      if (g.page !== s.page) continue
      const hit = lineLineIntersection(s.a, s.b, g.a, g.b)
      if (hit && hit.t > 0.001 && hit.t < 0.999) return hit.t
    }
    return null
  }

  const flip = (s: Shape | null, at: Vec, api: ToolApi) => {
    if (!s || done.has(s.id) || s.groundLine) return
    done.add(s.id)
    const t = s.kind === 'segment' ? crossing(s, api) : null
    if (t === null || s.kind !== 'segment') {
      documentActions.update([s.id], toggle)
      return
    }
    // Cut at the ground line; the part on the side clicked changes, the other stays as it was.
    const clickedFirst = dot(sub(at, s.a), sub(s.b, s.a)) / dot(sub(s.b, s.a), sub(s.b, s.a)) < t
    const stored = documentStore.get().shapes.find((x) => x.id === s.id)
    if (!stored || stored.kind !== 'segment') return
    const cut = add(stored.a, scale(sub(stored.b, stored.a), t))
    const first: Shape = { ...stored, b: cut }
    const second: Shape = { ...stored, id: newId(), a: cut, name: undefined }
    done.add(second.id)
    documentActions.update([s.id], () => (clickedFirst ? toggle(first) : first))
    documentActions.add([clickedFirst ? second : toggle(second)])
  }

  return {
    down(e, api) {
      dragging = true
      done = new Set()
      documentActions.beginGesture()
      flip(api.hit(e.world, (s) => s.kind !== 'point'), e.world, api)
    },
    move(e, api) {
      hover = api.hit(e.world, (s) => s.kind !== 'point')
      if (dragging) flip(hover, e.world, api)
    },
    up() {
      if (dragging) documentActions.endGesture()
      dragging = false
    },
    cancel() {
      if (dragging) documentActions.endGesture()
      dragging = false
      hover = null
      return false
    },
    overlays() {
      return hover ? outlineOf(hover).map((geom) => ({ kind: 'highlight' as const, geom })) : []
    },
    hint() {
      return 'Vista / oculta: clic en un trazo para pasarlo de continuo (visto) a discontinuo (oculto) y al revés · arrastra para cambiar varios'
    },
  }
}
