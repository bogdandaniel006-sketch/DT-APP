import { LAYER_PENCIL } from '../canvas/style'
import { baseName, downward, isGroundLine, nearestGroundLine, projectionName, sideOf, type GroundLine } from '../geometry/dihedral'
import { distance, segment } from '../geometry/primitives'
import type { SnapResult } from '../geometry/snapping'
import { add, dot, scale, sub } from '../geometry/vec'
import { suggestName } from '../pdf/detect'
import { appStore } from '../state/appStore'
import { documentActions } from '../state/documentStore'
import type { Vec } from '../types'
import { nextPointName } from '../utils/pointNames'
import { snapOverlay } from './overlays'
import type { Overlay, Tool, ToolApi } from './types'

/** Points closer than this (px) to an existing one select it instead of creating a duplicate. */
const SAME_POINT_PX = 6

/** In dihedral mode, a projection just placed, waiting for its other one on its reference line. */
interface Pending {
  p: Vec
  base: string
  ground: GroundLine
}

/**
 * Punto: click to create a named point (A, B, C… or the label printed next to
 * a PDF point). Clicking an existing point opens its name for editing.
 *
 * In dihedral mode, with a ground line on the sheet, a point is a projection: A'' above the line,
 * A' below it. Then the cursor runs along its reference line (at right angles to the ground line)
 * to place the other projection, which is joined to the first by a thin line; Esc leaves it out.
 */
export const createPointTool = (): Tool => {
  let cursor: Vec | null = null
  let snap: SnapResult | null = null
  let pending: Pending | null = null

  const existingAt = (p: Vec, api: ToolApi) => {
    const hit = api.hit(p, (s) => s.kind === 'point' && !s.text)
    return hit?.kind === 'point' && distance(hit.p, p) <= api.px(SAME_POINT_PX) ? hit : null
  }

  /** Name for a new point: the exercise's own label when there is one, else the next free letter. */
  const nameFor = (p: Vec, api: ToolApi) => {
    const fallback = api.nextPointName(p)
    if (snap?.source !== 'pdf') return fallback
    const page = api.pageAt(p)
    const label = suggestName(page, sub(p, api.pageOffset(page)))
    const taken = api.shapes.some((s) => s.page === page && s.name === label)
    return label && !taken ? label : fallback
  }

  /** The ground line a dihedral point refers to, when the mode is on and the sheet has one. */
  const groundFor = (p: Vec, api: ToolApi) => {
    if (!appStore.get().dihedral) return null
    const page = api.pageAt(p)
    return nearestGroundLine(api.shapes.filter((s) => s.page === page && isGroundLine(s)) as GroundLine[], p)
  }

  /** Next free letter for a pair of projections: A, B… whatever primes the taken names carry. */
  const nextBase = (p: Vec, api: ToolApi) => {
    const page = api.pageAt(p)
    return nextPointName(new Set(api.shapes.filter((s) => s.page === page && s.kind === 'point' && !s.text && s.name).map((s) => baseName(s.name!))))
  }

  /** Where the other projection goes for the cursor at raw: on the reference line of the pending point. */
  const otherAt = (raw: Vec, api: ToolApi) => {
    if (!pending) return raw
    const n = downward(pending.ground.a, pending.ground.b)
    snap = api.snapAlong(raw, pending.p, n)
    return add(pending.p, scale(n, dot(sub(snap.p, pending.p), n)))
  }

  return {
    down(e, api) {
      if (pending) {
        const q = otherAt(e.world, api)
        if (distance(q, pending.p) <= api.px(SAME_POINT_PX)) return
        const side = sideOf(pending.ground, q, api.px(2))
        documentActions.beginGesture()
        api.create([{ kind: 'point', p: q, name: projectionName(pending.base, side) }])
        // The reference line joining both projections, thin, on the construction layer.
        const ids = api.create([segment(pending.p, q)])
        documentActions.update(ids, (s) => ({ ...s, layer: 'construccion', pencil: { ...LAYER_PENCIL.construccion } }))
        documentActions.endGesture()
        pending = null
        return
      }
      snap = api.snap(e.world)
      const p = snap.p
      const existing = existingAt(p, api)
      if (existing && existing.kind === 'point') {
        appStore.set({ naming: { p: existing.p, id: existing.id, value: existing.name ?? '' } })
        return
      }
      const ground = groundFor(p, api)
      if (!ground) {
        api.create([{ kind: 'point', p, name: nameFor(p, api) }])
        return
      }
      const base = nextBase(p, api)
      const side = sideOf(ground, p, api.px(2))
      api.create([{ kind: 'point', p, name: projectionName(base, side) }])
      if (side !== 'on') pending = { p, base, ground }
    },
    move(e, api) {
      if (pending) {
        cursor = otherAt(e.world, api)
        return
      }
      snap = api.snap(e.world)
      cursor = snap.p
    },
    up() {},
    cancel() {
      const had = pending !== null
      pending = null
      return had
    },
    overlays(api) {
      if (!cursor) return []
      const out: Overlay[] = []
      if (pending) {
        const side = sideOf(pending.ground, cursor, api.px(2))
        out.push({ kind: 'guide', a: pending.p, b: cursor }, { kind: 'marker', p: cursor, label: projectionName(pending.base, side) })
        return [...out, ...snapOverlay(snap)]
      }
      const existing = existingAt(cursor, api)
      if (!existing) {
        const ground = groundFor(cursor, api)
        const label = ground ? projectionName(nextBase(cursor, api), sideOf(ground, cursor, api.px(2))) : nameFor(cursor, api)
        out.push({ kind: 'marker', p: cursor, label })
      }
      return [...out, ...snapOverlay(snap)]
    },
    warning() {
      return pending ? `¡Ojo! Si no quieres la otra proyección de ${pending.base}, pulsa Esc antes de seguir` : null
    },
    hint() {
      if (pending) return `Clic para poner la otra proyección de ${pending.base} sobre su línea de referencia · Esc para no ponerla`
      return appStore.get().dihedral
        ? `Clic para poner una proyección: ${projectionName('A', 'above')} sobre la línea de tierra, ${projectionName('A', 'below')} debajo · clic sobre un punto para renombrarlo`
        : 'Clic para crear un punto con nombre · clic sobre un punto para renombrarlo'
    },
  }
}
