import { downward, groundTicks, isGroundLine, nearestGroundLine, type GroundLine } from '../geometry/dihedral'
import { distance, segment } from '../geometry/primitives'
import type { SnapResult } from '../geometry/snapping'
import { mmToPt } from '../geometry/units'
import { add, scale } from '../geometry/vec'
import { LAYER_PENCIL } from '../canvas/style'
import { appStore } from '../state/appStore'
import { documentActions } from '../state/documentStore'
import type { Vec } from '../types'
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
