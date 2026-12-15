import { constrainDirection } from '../geometry/angles'
import { angle, distance } from '../geometry/primitives'
import type { SnapResult } from '../geometry/snapping'
import { mmToPt } from '../geometry/units'
import { add, dot, fromAngle, sub, toRad } from '../geometry/vec'
import { baseName, downward, isGroundLine, nearestGroundLine, projectionName, sideOf, type GroundLine } from '../geometry/dihedral'
import { appStore } from '../state/appStore'
import { documentActions } from '../state/documentStore'
import type { Vec } from '../types'
import { addTraces } from './dihedralTools'
import { segmentOverlays, snapOverlay } from './overlays'
import type { Overlay, Tool, ToolApi, ToolPointer } from './types'

export const SHIFT_STEP = toRad(15)
/** A press-drag-release longer than this (screen px) draws the line in one gesture. */
const DRAG_PX = 6

/**
 * Resolves the end point of a line from `start`: object snaps win, otherwise
 * the direction is gently snapped (or locked with Shift).
 */
export const resolveLineEnd = (
  start: Vec,
  e: ToolPointer,
  api: ToolApi,
): { p: Vec; snap: SnapResult | null; dir: number | null } => {
  if (e.shift) {
    const c = constrainDirection(start, e.world, { lockStep: SHIFT_STEP })
    return { p: c.p, snap: null, dir: c.snapped }
  }
  const snap = api.snap(e.world)
  if (snap.kind) return { p: snap.p, snap, dir: null }
  if (api.snapMode === 'libre') return { p: e.world, snap: null, dir: null }
  const c = constrainDirection(start, e.world, { extra: api.instrumentAngles })
  return { p: c.p, snap: null, dir: c.snapped }
}

export const createLineTool = (): Tool => {
  let start: Vec | null = null
  let downScreen: Vec | null = null
  let cursor: Vec | null = null
  let snap: SnapResult | null = null
  let dir: number | null = null
  /** Dihedral mode: a projection of a line just drawn, waiting for the other one to give its traces. */
  /** Dihedral mode: the end of the line is close to the ground line but not caught on it. */
  let nearGround = false
  let pending: { id: string; a: Vec; b: Vec; side: 'above' | 'below'; ground: GroundLine } | null = null

  /** Next free lower-case letter for a line: r, s, t… */
  const nextLineName = (api: ToolApi, page: number) => {
    const taken = new Set(api.shapes.filter((s) => s.page === page && s.kind === 'segment' && s.name).map((s) => baseName(s.name!)))
    const letters = 'rstuvwmnpqabcdefghijkloxyz'
    for (const l of letters) if (!taken.has(l)) return l
    return 'r'
  }

  /** In dihedral mode, a line drawn above or below the ground line is one projection of a line. */
  const pairUp = (id: string, a: Vec, b: Vec, api: ToolApi) => {
    if (!appStore.get().dihedral) return
    const page = api.pageAt(a)
    const ground = nearestGroundLine(api.shapes.filter((s) => s.page === page && isGroundLine(s)) as GroundLine[], a)
    if (!ground) return
    const sa = sideOf(ground, a, api.px(2))
    const sb = sideOf(ground, b, api.px(2))
    const side = sa === 'on' ? sb : sa
    if (side === 'on' || (sb !== 'on' && sb !== side)) return
    if (!pending || pending.side === side || !api.shapes.some((s) => s.id === pending!.id)) {
      pending = { id, a, b, side, ground }
      return
    }
    const first = pending
    pending = null
    const base = nextLineName(api, page)
    documentActions.beginGesture()
    documentActions.update([first.id], (s) => ({ ...s, name: projectionName(base, first.side) }))
    documentActions.update([id], (s) => ({ ...s, name: projectionName(base, side) }))
    const upper = first.side === 'above' ? first : { a, b }
    const lower = first.side === 'above' ? { a, b } : first
    const { made: traces, merged } = addTraces(api, ground, upper, lower, base)
    documentActions.update([first.id], (s) => ({ ...s, dihedralLine: { partner: id, traces, merged } }))
    documentActions.update([id], (s) => ({ ...s, dihedralLine: { partner: first.id, traces, merged } }))
    documentActions.endGesture()
  }

  const track = (e: ToolPointer, api: ToolApi) => {
    if (!start) {
      snap = api.snap(e.world)
      cursor = snap.p
      dir = null
      return
    }
    const r = resolveLineEnd(start, e, api)
    cursor = r.p
    snap = r.snap
    dir = r.dir
    nearGround = false
    if (appStore.get().dihedral && !snap?.kind) {
      const page = api.pageAt(start)
      const g = nearestGroundLine(api.shapes.filter((s) => s.page === page && isGroundLine(s)) as GroundLine[], cursor)
      if (g) {
        const off = Math.abs(dot(sub(cursor, g.a), downward(g.a, g.b)))
        nearGround = off > api.px(0.5) && off < api.px(14)
      }
    }
  }

  const finish = (api: ToolApi) => {
    if (!start || !cursor) return
    if (distance(start, cursor) < api.px(2)) api.create([{ kind: 'point', p: start }])
    else {
      const [id] = api.create([{ kind: 'segment', a: start, b: cursor }])
      if (id) pairUp(id, start, cursor, api)
    }
    start = null
    downScreen = null
  }

  return {
    exact() {
      return start ? { label: 'Longitud', unit: 'mm' } : null
    },
    applyExact(mm, api) {
      if (!start || mm <= 0) return
      // Along the direction the cursor shows (snapped or locked as it is drawn); rightwards if it shows none.
      const towards = cursor && distance(start, cursor) > api.px(1) ? angle(start, cursor) : 0
      cursor = add(start, fromAngle(towards, mmToPt(mm)))
      finish(api)
    },
    down(e, api) {
      track(e, api)
      if (!start) {
        start = cursor
        downScreen = e.screen
        return
      }
      finish(api)
    },
    move(e, api) {
      track(e, api)
    },
    up(e, api) {
      if (start && downScreen && distance(downScreen, e.screen) > DRAG_PX) {
        track(e, api)
        finish(api)
      }
      downScreen = null
    },
    cancel() {
      const had = start !== null || pending !== null
      if (start === null) pending = null
      start = null
      downScreen = null
      return had
    },
    overlays(api) {
      const out: Overlay[] = []
      if (start && cursor) {
        if (dir !== null) out.push({ kind: 'ray', origin: start, dir })
        out.push(...segmentOverlays(start, cursor, api, { names: ['A', 'B'] }))
      }
      out.push(...snapOverlay(snap))
      return out
    },
    warning() {
      if (nearGround) return '¡Engancha el extremo justo en la línea de tierra para que las trazas cuadren!'
      if (pending) return '¡Ojo! Si la próxima línea no es la otra proyección de esta recta, pulsa Esc antes'
      return null
    },
    hint() {
      if (!start && pending) {
        const other = projectionName('r', pending.side === 'above' ? 'below' : 'above')
        return `Dibuja la otra proyección de la recta (${other}) al otro lado de la línea de tierra y saldrán sus trazas · Esc para no hacerlo`
      }
      return start
        ? 'Clic para fijar el punto final · o escribe la longitud · Shift bloquea el ángulo'
        : 'Clic para fijar el punto inicial · dos clics en el mismo sitio crean un punto'
    },
  }
}
