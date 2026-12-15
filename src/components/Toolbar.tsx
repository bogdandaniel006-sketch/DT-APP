import { DraftingCompass, EyeOff, Eraser, MousePointer2, MoveHorizontal, PaintRoller, PencilLine, RulerDimensionLine, Slash, Type } from 'lucide-react'
import type { ReactNode } from 'react'
import { appStore, hideInstrument, setDihedral, setTool } from '../state/appStore'
import { useStore } from '../state/createStore'
import { shortcutLabel, shortcutStore, type ShortcutId } from '../state/shortcuts'
import type { ToolId } from '../types'
import { SantaHat } from './Christmas'
import { LayerMenu } from './LayerMenu'
import { setNotation } from '../tools/dihedralTools'
import { ArcIcon, BisectorIcon, GroundLineIcon, ReferralIcon, CartabonIcon, ConicIcon, EscuadraIcon, HatchIcon, ParallelIcon, PerpendicularIcon, PointIcon } from './ToolIcons'
import { IconButton } from './ui/IconButton'

interface ToolDef {
  id: ToolId
  label: string
  /** Fixed key; every other tool takes its key from the user's shortcuts. */
  shortcut?: string
  icon: ReactNode
}

export const TOOLS: readonly ToolDef[] = [
  { id: 'select', label: 'Seleccionar', icon: <MousePointer2 size={18} /> },
  { id: 'point', label: 'Punto', icon: <PointIcon /> },
  { id: 'line', label: 'Línea', icon: <Slash size={18} /> },
  { id: 'perpendicular', label: 'Perpendicular', icon: <PerpendicularIcon /> },
  { id: 'parallel', label: 'Paralela', icon: <ParallelIcon /> },
  { id: 'bisector', label: 'Mediatriz', icon: <BisectorIcon /> },
  { id: 'compass', label: 'Compás', icon: <DraftingCompass size={18} /> },
  { id: 'arc', label: 'Arco', icon: <ArcIcon /> },
  { id: 'conic', label: 'Cónicas: elipse, hipérbola y parábola', icon: <ConicIcon /> },
  { id: 'escuadra', label: 'Escuadra', icon: <EscuadraIcon /> },
  { id: 'cartabon', label: 'Cartabón', icon: <CartabonIcon /> },
  { id: 'measure-distance', label: 'Medir distancia y ángulo', icon: <RulerDimensionLine size={18} /> },
  { id: 'dimension', label: 'Cota', icon: <MoveHorizontal size={18} /> },
  { id: 'text', label: 'Texto', icon: <Type size={18} /> },
  { id: 'freehand', label: 'Mano alzada: escribir y dibujar libre', icon: <PencilLine size={18} /> },
  { id: 'hatch', label: 'Rayado de cortes y secciones', icon: <HatchIcon /> },
  { id: 'format', label: 'Copiar formato: lleva el lápiz y el color de un trazo a otros', icon: <PaintRoller size={18} /> },
  { id: 'eraser', label: 'Borrar', shortcut: 'Supr', icon: <Eraser size={18} /> },
]

/** Tools of dihedral mode, shown first while it is on. */
const DIHEDRAL_TOOLS: readonly ToolDef[] = [
  { id: 'groundline', label: 'Línea de tierra', icon: <GroundLineIcon /> },
  { id: 'referral', label: 'Línea de referencia: perpendicular a la línea de tierra', icon: <ReferralIcon /> },
  { id: 'hidden', label: 'Vista / oculta: clic en un trazo para hacerlo discontinuo o continuo', icon: <EyeOff size={18} /> },
]

export const Toolbar = () => {
  const tool = useStore(appStore, (s) => s.tool)
  const dihedral = useStore(appStore, (s) => s.dihedral)
  const notation = useStore(appStore, (s) => s.notation)
  const shown = dihedral ? [...DIHEDRAL_TOOLS, ...TOOLS] : TOOLS
  const instruments = useStore(appStore, (s) => s.instruments)
  const keys = useStore(shortcutStore, (s) => s.keys)

  const choose = (id: ToolId) => {
    if ((id === 'escuadra' || id === 'cartabon') && tool === id) hideInstrument(id)
    else if (id === 'measure-distance' && tool === 'measure-angle') return
    else setTool(id)
  }

  return (
    // A phone held upright: the bar is one row along the bottom that slides sideways. Held sideways: four columns.
    <div className="absolute left-4 top-4 z-20 flex flex-col items-stretch gap-2 short:left-2 short:top-2 max-sm:inset-x-2 max-sm:bottom-2 max-sm:top-auto max-sm:z-30 max-sm:flex-col-reverse max-sm:items-stretch">
    <nav
      aria-label="Herramientas"
      className={`float xmas-frame relative grid grid-cols-2 gap-1 rounded-2xl p-1.5 short:grid-cols-4 max-sm:flex max-sm:items-center ${dihedral ? 'dihedral-frame' : ''}`}
    >
      <SantaHat className="absolute -right-5 -top-5 z-10 w-11 rotate-[24deg] max-sm:hidden short:hidden" />
      <div className="contents max-sm:no-scrollbar max-sm:flex max-sm:min-w-0 max-sm:flex-1 max-sm:gap-1 max-sm:overflow-x-auto">
      {shown.map((t) => {
        // One button for both measuring modes; the bottom bar switches between them.
        const active = tool === t.id || (t.id === 'measure-distance' && tool === 'measure-angle')
        const instrumentOn = (t.id === 'escuadra' || t.id === 'cartabon') && instruments[t.id].visible
        return (
          <div key={t.id} className="relative">
            <IconButton
              label={instrumentOn && active ? `${t.label} · clic para guardarla` : t.label}
              shortcut={t.shortcut ?? shortcutLabel(keys[t.id as ShortcutId])}
              tooltipSide="right"
              active={active}
              dot={instrumentOn && !active}
              onClick={() => choose(t.id)}
            >
              {t.icon}
            </IconButton>
          </div>
        )
      })}
      </div>
      <div className="col-span-2 mx-2 my-1 h-px bg-black/[0.06] short:col-span-4 max-sm:mx-0.5 max-sm:my-0 max-sm:h-6 max-sm:w-px max-sm:shrink-0" />
      {/* Relative: the layers reminder opens beside the whole bar, not over it. */}
      <div className="relative col-span-2 flex justify-center short:col-span-4 max-sm:shrink-0">
        <LayerMenu />
      </div>
    </nav>
    {/* Dihedral mode, outside the bar: its own tools, projections in pairs, Greek names for planes. */}
    <div className="flex flex-col items-stretch gap-1.5 max-sm:flex-row max-sm:items-center">
      <button
        type="button"
        onClick={() => setDihedral(!dihedral)}
        title={dihedral ? 'Clic para volver al modo normal' : 'Herramientas y nombres del sistema diédrico'}
        className={`float whitespace-nowrap rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors ${dihedral ? 'dihedral-on' : 'text-ink hover:bg-accent-soft'}`}
      >
        Modo diédrico
      </button>
      {dihedral && (
        <div role="radiogroup" aria-label="Nombres de las proyecciones" className="float relative grid grid-cols-2 rounded-xl p-1 text-[11px] font-semibold">
          <span
            aria-hidden
            className="dihedral-thumb absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg transition-transform duration-200"
            style={{ transform: notation === 'numeros' ? 'translateX(100%)' : 'none' }}
          />
          {(['comillas', 'numeros'] as const).map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={notation === n}
              title={n === 'comillas' ? "Comillas: A'' arriba, A' abajo" : 'Números: A₂ arriba, A₁ abajo'}
              onClick={() => setNotation(n)}
              className={`relative z-10 whitespace-nowrap rounded-lg px-0.5 py-1 transition-colors ${notation === n ? 'text-white' : 'text-ink/70'}`}
            >
              {n === 'comillas' ? "A'' A'" : 'A₂ A₁'}
            </button>
          ))}
        </div>
      )}
    </div>
    </div>
  )
}
