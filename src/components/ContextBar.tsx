import { Check, EyeOff, FlipVertical2, Layers, Pencil as PencilIcon, Ruler, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { measurements, shapeName } from '../geometry/shapes'
import { appStore, flipInstrument, hideInstrument, setTool } from '../state/appStore'
import { useStore } from '../state/createStore'
import { documentActions, documentStore } from '../state/documentStore'
import { shortcutLabel, shortcutStore } from '../state/shortcuts'
import { toolTick, tools } from '../tools/registry'
import { isGeometry, isHatch, isText, type ConicType, type LayerId, type Pencil, type PencilHardness, type PencilWidth, type ToolId } from '../types'
import { distance } from '../geometry/primitives'
import { pageOffset } from '../geometry/layout'
import { MAX_TEXT_LENGTH } from '../geometry/text'
import { add } from '../geometry/vec'
import { MAX_NAME_LENGTH, normalizePointName } from '../utils/pointNames'
import { formatCoordinate, formatLength } from '../utils/format'
import { dimensionFigure } from '../canvas/dimension'
import { LAYERS, PENCIL_COLORS } from '../canvas/style'
import { HATCH_ANGLES } from '../geometry/hatch'
import { hatchStore, relineHatches } from '../tools/hatchTool'
import { conicStore } from '../tools/conicTool'
import { MenuItem, Popover } from './ui/Popover'
import { Segmented } from './ui/Segmented'
import { ExactEntry } from './ExactEntry'
import { placeAutomaticGroundLine, renameShape } from '../tools/dihedralTools'
import { GroundLineIcon } from './ToolIcons'
import { GreekPicker } from './GreekPicker'
import { Tooltip } from './ui/Tooltip'

const PENCIL_TOOLS: readonly ToolId[] = ['point', 'text', 'dimension', 'line', 'perpendicular', 'parallel', 'bisector', 'compass', 'arc', 'conic', 'freehand', 'escuadra', 'cartabon']

const WIDTHS = [
  { value: 0.25, label: '0,25' },
  { value: 0.35, label: '0,35' },
  { value: 0.5, label: '0,50' },
] as const
const HARDNESS = [
  { value: '2H', label: '2H' },
  { value: 'H', label: 'H' },
  { value: 'HB', label: 'HB' },
] as const
type StrokeKind = 'solid' | 'dashed' | 'dashdot'
const SAMPLE_DASH: Record<StrokeKind, string | undefined> = { solid: undefined, dashed: '4 3', dashdot: '7 3 0.1 3' }
/** A short line, continuous, dashed or chain: the choice of stroke, drawn instead of written. */
const LineSample = ({ kind = 'solid' }: { kind?: StrokeKind }) => (
  <svg width="24" height="12" viewBox="0 0 24 12" aria-hidden className="block">
    <path d="M2 6h20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray={SAMPLE_DASH[kind]} />
  </svg>
)
const STROKES = [
  { value: 'solid', label: <LineSample />, hint: 'Continua' },
  { value: 'dashed', label: <LineSample kind="dashed" />, hint: 'Discontinua' },
  { value: 'dashdot', label: <LineSample kind="dashdot" />, hint: 'Trazo y punto · ejes de simetría' },
] as const
const strokeOf = (pencil: Pencil): StrokeKind => (pencil.dashDot ? 'dashdot' : pencil.dashed ? 'dashed' : 'solid')

/** How graphite shows in the colour picker (the real shade depends on the lead). */
const GRAPHITE_SWATCH = '#1F2329'

const Divider = () => <div className="h-5 w-px bg-black/[0.07]" />

const SWATCH = 'h-5 w-5 rounded-full outline-none ring-offset-2 ring-offset-white transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-accent/60'

/** The colour wheel, for the swatch that opens the picker of any colour. */
const RAINBOW = 'conic-gradient(#ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)'

/**
 * Any colour, through the browser's own picker (RGB, hue and saturation, hexadecimal). It is
 * applied once the picker is closed, so trying colours out leaves a single step to undo.
 */
const CustomColor = ({ color, onPick }: { color: string | undefined; onPick: (color: string) => void }) => {
  const input = useRef<HTMLInputElement>(null)
  const custom = color && !PENCIL_COLORS.some((c) => c.value.toLowerCase() === color.toLowerCase()) ? color : undefined
  useEffect(() => {
    const el = input.current
    if (!el) return
    const onChange = () => onPick(el.value.toUpperCase())
    el.addEventListener('change', onChange)
    return () => el.removeEventListener('change', onChange)
  }, [onPick])
  return (
    <label
      title="Otro color"
      className={`${SWATCH} relative cursor-pointer focus-within:ring-2 focus-within:ring-accent/60 ${custom ? 'ring-2 ring-accent' : ''}`}
      style={{ background: custom ?? RAINBOW }}
    >
      <input ref={input} type="color" aria-label="Otro color" defaultValue={custom ?? '#2563EB'} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
    </label>
  )
}

/** Colour of the stroke, tucked behind a small dot: graphite unless another is picked by hand. */
const ColorPicker = ({ color, onChange }: { color: string | undefined; onChange: (color: string | undefined) => void }) => (
  <Popover
    side="top"
    align="right"
    trigger={({ toggle }) => (
      <Tooltip label="Color del trazo" side="top">
        <button
          type="button"
          aria-label="Color del trazo"
          onClick={toggle}
          className="grid h-7 w-7 place-items-center rounded-lg outline-none transition-colors hover:bg-black/[0.04] focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <span className={`h-3.5 w-3.5 rounded-full ${color ? '' : 'dark:shadow-[0_0_0_1px_rgba(255,255,255,0.3)]'}`} style={{ background: color ?? GRAPHITE_SWATCH }} />
        </button>
      </Tooltip>
    )}
  >
    {(close) => (
      <div className="grid grid-cols-7 gap-2 px-1.5 py-1">
        {[{ value: undefined, label: 'Grafito' }, ...PENCIL_COLORS].map((c) => (
          <button
            key={c.label}
            type="button"
            aria-label={c.label}
            title={c.label}
            onClick={() => {
              onChange(c.value)
              close()
            }}
            className={`${SWATCH} ${c.value ? '' : 'dark:shadow-[0_0_0_1px_rgba(255,255,255,0.25)]'} ${c.value?.toLowerCase() === color?.toLowerCase() ? 'ring-2 ring-accent' : ''}`}
            style={{ background: c.value ?? GRAPHITE_SWATCH }}
          />
        ))}
        <CustomColor
          color={color}
          onPick={(picked) => {
            onChange(picked)
            close()
          }}
        />
      </div>
    )}
  </Popover>
)

/** The pencil: width, lead, stroke and colour. Its heading is left out where room is short (a selection). */
const PencilPicker = ({ pencil, onChange, heading = true }: { pencil: Pencil; onChange: (p: Pencil) => void; heading?: boolean }) => (
  <div className="flex items-center gap-1.5 max-sm:flex-wrap max-sm:justify-center">
    {heading && <span className="text-[11px] font-medium uppercase tracking-wider text-faint max-sm:hidden">Lápiz</span>}
    <Segmented<PencilWidth>
      label="Grosor"
      value={pencil.width}
      options={WIDTHS}
      onChange={(width) => onChange({ ...pencil, width })}
    />
    <Segmented<PencilHardness>
      label="Dureza"
      value={pencil.hardness}
      options={HARDNESS}
      onChange={(hardness) => onChange({ ...pencil, hardness })}
    />
    <Segmented<StrokeKind>
      label="Trazo"
      value={strokeOf(pencil)}
      options={STROKES}
      onChange={(stroke) => onChange({ ...pencil, dashed: stroke === 'dashed', dashDot: stroke === 'dashdot' })}
    />
    <ColorPicker color={pencil.color} onChange={(color) => onChange({ ...pencil, color })} />
  </div>
)

const TextButton = ({
  icon,
  children,
  onClick,
  tone,
  active,
}: {
  icon: ReactNode
  children: ReactNode
  onClick: () => void
  tone?: 'danger'
  active?: boolean
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${
      active
        ? 'bg-accent-soft text-accent'
        : tone === 'danger'
          ? 'text-ink/70 hover:bg-red-50 hover:text-red-600'
          : 'text-ink/70 hover:bg-black/[0.04] hover:text-ink'
    }`}
  >
    {icon}
    {children}
  </button>
)

const CompassOptions = ({ tool }: { tool: 'compass' | 'arc' }) => {
  const radius = useStore(appStore, (s) => s.compassRadius)
  const measuring = useStore(appStore, (s) => s.measuring)
  return (
    <>
      <Segmented<'compass' | 'arc'>
        label="Tipo"
        value={tool}
        options={[
          { value: 'compass', label: 'Circunferencia' },
          { value: 'arc', label: 'Arco' },
        ]}
        onChange={setTool}
      />
      <Divider />
      {radius ? (
        <div className="flex items-center gap-1 rounded-lg bg-accent-soft py-0.5 pl-2 pr-0.5 text-xs font-medium tabular-nums text-accent">
          <Ruler size={13} />
          Radio fijo {formatLength(radius)}
          <button
            type="button"
            aria-label="Olvidar medida"
            onClick={() => appStore.set({ compassRadius: null })}
            className="grid h-6 w-6 place-items-center rounded-md outline-none hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        <Tooltip label="Copia una distancia AB para usarla como radio" side="top">
          <TextButton icon={<Ruler size={14} />} active={measuring} onClick={() => appStore.set({ measuring: !measuring })}>
            Tomar medida
          </TextButton>
        </Tooltip>
      )}
    </>
  )
}

/**
 * Name of the selected point, line or circle, or the words of a selected text. Edits commit on
 * Enter or when leaving the field (one undo step). A name can be emptied to remove it; a text cannot.
 */
const NameField = ({ id, name, writing, label = 'Nombre', placeholder }: { id: string; name: string; writing: boolean; label?: string; placeholder?: string }) => {
  const dihedral = useStore(appStore, (s) => s.dihedral)
  const [value, setValue] = useState(name)
  useEffect(() => setValue(name), [name, id])
  const commit = () => {
    const next = writing ? value.trim().slice(0, MAX_TEXT_LENGTH) : normalizePointName(value)
    if (next === name || (writing && !next)) return setValue(name)
    renameShape(id, next)
  }
  // A name says what it is inside its empty box; a text and a dimension figure keep their heading.
  const heading = writing || label !== 'Nombre'
  return (
    <label className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-faint">
      {heading && (writing ? 'Texto' : label)}
      <input
        value={value}
        maxLength={writing ? MAX_TEXT_LENGTH : MAX_NAME_LENGTH}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') {
            setValue(name)
            ;(e.target as HTMLInputElement).blur()
          }
        }}
        spellCheck={false}
        aria-label={writing ? 'Texto' : label}
        placeholder={placeholder ?? (heading ? undefined : 'Nombre')}
        data-testid="point-name-input"
        className={`h-7 rounded-md bg-black/[0.04] px-2 text-[13px] normal-case tracking-normal text-ink outline-none focus:bg-accent-soft focus:text-accent ${
          writing ? 'w-52 font-normal' : 'w-[4.5rem] text-center font-semibold placeholder:font-normal placeholder:text-faint'
        }`}
      />
      {dihedral && !writing && (
        <GreekPicker
          onPick={(ch) => {
            const next = normalizePointName(value + ch)
            setValue(next)
            if (next !== name) renameShape(id, next)
          }}
        />
      )}
    </label>
  )
}

const Info = ({ children }: { children: ReactNode }) => (
  <span className="text-[12.5px] tabular-nums text-accent" data-testid="selection-info">
    {children}
  </span>
)

/**
 * The layer of what is selected, and moving it to another. Only the layer changes: each stroke
 * keeps its pencil. With strokes from several layers none is marked until one is picked.
 */
/**
 * The layer of what is selected, behind a button with the icon of the layers: it opens upwards
 * with the three, the current one ticked, and moves the selection to the one picked. Only the
 * layer changes: each stroke keeps its pencil. With strokes from several layers none is ticked.
 */
const LayerChoice = ({ ids, layers }: { ids: readonly string[]; layers: readonly LayerId[] }) => {
  const shared = layers.every((l) => l === layers[0]) ? layers[0] : undefined
  const name = LAYERS.find((l) => l.id === shared)?.name
  return (
    <Popover
      side="top"
      align="right"
      trigger={({ open, toggle }) => (
        <Tooltip label={name ? `Capa: ${name}` : 'Capa: varias'} side="top">
          <button
            type="button"
            aria-label={name ? `Capa: ${name} · cambiar de capa` : 'Cambiar de capa'}
            onClick={toggle}
            className={`grid h-7 w-7 place-items-center rounded-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${
              open ? 'bg-accent-soft text-accent' : 'text-ink/70 hover:bg-black/[0.04] hover:text-ink'
            }`}
          >
            <Layers size={16} />
          </button>
        </Tooltip>
      )}
    >
      {(close) => (
        <div className="w-52">
          <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-faint">Mover a la capa</p>
          {[...LAYERS].reverse().map((l) => (
            <MenuItem
              key={l.id}
              icon={l.id === shared ? <Check size={15} strokeWidth={2.4} /> : <span className="block w-[15px]" />}
              label={l.name}
              checked={l.id === shared}
              onSelect={() => {
                close()
                if (l.id === shared) return
                documentActions.update(ids, (s) => ({ ...s, layer: l.id }))
                // Into a hidden layer it would vanish while selected: that layer is shown again.
                appStore.set({ hiddenLayers: appStore.get().hiddenLayers.filter((h) => h !== l.id) })
              }}
            />
          ))}
        </div>
      )}
    </Popover>
  )
}

const SelectionInfo = ({ ids }: { ids: readonly string[] }) => {
  const shapes = useStore(documentStore, (s) => s.shapes)
  const selected = shapes.filter((s) => ids.includes(s.id))
  if (!selected.length) return null
  const first = selected[0]!
  const single = selected.length === 1
  const geometry = selected.filter(isGeometry)
  const hatches = selected.filter(isHatch)
  const samePencil = geometry.every(
    (s) =>
      s.pencil.width === first.pencil.width &&
      s.pencil.hardness === first.pencil.hardness &&
      !s.pencil.dashed === !first.pencil.dashed &&
      !s.pencil.dashDot === !first.pencil.dashDot &&
      s.pencil.color === first.pencil.color,
  )
  // Contextual facts, read from the exact document coordinates.
  let info: string[] = single ? measurements(first) : []
  const writing = isText(first)
  if (single && first.kind === 'point') info = writing ? [] : [`X ${formatCoordinate(first.p.x)} mm`, `Y ${formatCoordinate(first.p.y)} mm`]
  if (single && (first.kind === 'circle' || first.kind === 'arc')) {
    const centre = shapes.find((s) => s.kind === 'point' && s.page === first.page && s.name && distance(s.p, first.c) < 1e-6)
    if (centre?.name) info = [`Centro ${centre.name}`, ...info]
  }
  return (
    <>
      <span className="text-[12.5px] font-medium text-ink">{single ? (writing ? 'Texto' : first.kind === 'segment' && first.dimension ? 'Cota' : shapeName(first)) : `${selected.length} elementos`}</span>
      {single && isGeometry(first) && !writing && (
        <NameField
          id={first.id}
          name={first.name ?? ''}
          writing={false}
          {...(first.kind === 'segment' && first.dimension && { label: 'Cifra', placeholder: dimensionFigure(first.a, first.b) })}
        />
      )}
      {single && first.kind === 'point' && writing && (
        <>
          <TextButton
            icon={<PencilIcon size={14} />}
            onClick={() => {
              // Its box opens on the sheet, where the text is.
              const { pageRects } = appStore.get()
              const p = add(first.p, pageOffset(pageRects, first.page))
              appStore.set({ tool: 'text', selection: [], naming: { p, id: first.id, value: first.name ?? '', text: true } })
            }}
          >
            Editar
          </TextButton>
        </>
      )}
      {info.length > 0 && <Info>{info.join(' · ')}</Info>}
      {hatches.length > 0 && geometry.length === 0 && (
        <>
          <Divider />
          <HatchOptions angle={hatches[0]!.angle} spacing={hatches[0]!.spacing} onChange={(patch) => void relineHatches(hatches.map((h) => h.id), patch)} />
          <ColorPicker
            color={hatches[0]!.pencil.color}
            onChange={(color) => documentActions.update(hatches.map((h) => h.id), (s) => ({ ...s, pencil: { ...s.pencil, color } }))}
          />
        </>
      )}
      {geometry.length > 0 && (
        <>
          <Divider />
          <PencilPicker
            pencil={samePencil ? first.pencil : { width: 0.35, hardness: 'H' }}
            onChange={(pencil) => documentActions.update(geometry.map((s) => s.id), (s) => ({ ...s, pencil }))}
            heading={false}
          />
        </>
      )}
      <Divider />
      <div className="flex items-center gap-0.5">
        <LayerChoice ids={ids} layers={selected.map((s) => s.layer)} />
        <Tooltip label="Borrar" shortcut="Supr" side="top">
          <button
            type="button"
            aria-label="Borrar"
            onClick={() => {
              documentActions.remove(ids)
              appStore.set({ selection: [] })
            }}
            className="grid h-7 w-7 place-items-center rounded-lg text-ink/70 outline-none transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Trash2 size={15} />
          </button>
        </Tooltip>
      </div>
    </>
  )
}

/** Which conic the tool draws: the three share one tool. */
const ConicOptions = () => {
  const type = useStore(conicStore, (s) => s.type)
  return (
    <Segmented<ConicType>
      label="Cónica"
      value={type}
      options={[
        { value: 'ellipse', label: 'Elipse' },
        { value: 'hyperbola', label: 'Hipérbola' },
        { value: 'parabola', label: 'Parábola' },
      ]}
      onChange={(t) => conicStore.set({ type: t })}
    />
  )
}

const HATCH_ANGLE_OPTIONS =HATCH_ANGLES.map((a) => ({ value: a, label: `${a}°` }))
const HATCH_SPACINGS = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
] as const

/**
 * Angle and spacing of section lining: for the next areas lined, or for the selected linings,
 * which are lined again. The standard alternates the angle between adjacent parts.
 */
const HatchOptions = ({ angle, spacing, onChange }: { angle: number; spacing: number; onChange: (patch: { angle?: number; spacing?: number }) => void }) => (
  <div className="flex items-center gap-1.5">
    <span className="text-[11px] font-medium uppercase tracking-wider text-faint">Rayado</span>
    <Segmented<number> label="Ángulo" value={angle} options={HATCH_ANGLE_OPTIONS} onChange={(a) => onChange({ angle: a })} />
    <Segmented<number> label="Separación" value={spacing} options={HATCH_SPACINGS} onChange={(s) => onChange({ spacing: s })} />
    <span className="text-[12px] text-muted">mm</span>
  </div>
)

const MeasureOptions =({ tool }: { tool: 'measure-distance' | 'measure-angle' }) => (
  <Segmented<'measure-distance' | 'measure-angle'>
    label="Medir"
    value={tool}
    options={[
      { value: 'measure-distance', label: 'Distancia' },
      { value: 'measure-angle', label: 'Ángulo' },
    ]}
    onChange={setTool}
  />
)

/** Bottom bar: step hint plus the few options the current tool needs. Hidden otherwise. */
export const ContextBar = () => {
  const tool = useStore(appStore, (s) => s.tool)
  const pencil = useStore(appStore, (s) => s.pencil)
  const selection = useStore(appStore, (s) => s.selection)
  useStore(appStore, (s) => s.measuring)
  useStore(appStore, (s) => s.compassRadius)
  useStore(toolTick, (s) => s.n)
  const flipKey = useStore(shortcutStore, (s) => s.keys.flip)

  const hint = tools[tool].hint()
  const shapesNow = useStore(documentStore, (s) => s.shapes)
  // A line of dihedral mode selected: a Greek name turns it into a plane, and its traces go.
  const pickedLine = tool === 'select' && selection.length === 1 ? shapesNow.find((s) => s.id === selection[0] && s.dihedralLine) : undefined
  const warning =
    tools[tool].warning?.() ??
    (pickedLine ? '¡Ojo! Con una letra griega la recta pasa a ser un plano y se borran sus trazas!' : null)
  const showSelection = tool === 'select' && selection.length > 0
  const showPencil = PENCIL_TOOLS.includes(tool)
  const measureTool = tool === 'measure-distance' || tool === 'measure-angle' ? tool : null
  const hatching = tool === 'hatch'
  const hatch = useStore(hatchStore, (s) => s)
  const instrument = tool === 'escuadra' || tool === 'cartabon' ? tool : null
  const ground = tool === 'groundline'

  if (!hint && !showSelection && !showPencil && !measureTool && !hatching && !ground) return null

  return (
    // On a phone it sits above the row of tools, and its options wrap instead of running off the screen.
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center gap-2 max-sm:bottom-[66px] max-sm:px-2 short:bottom-2 short:pl-[184px]">
      {warning && (
        <p
          key={warning}
          role="status"
          className="animate-pop max-w-[min(640px,100%)] rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-1.5 text-center text-[13.5px] font-semibold text-amber-900 shadow-[0_2px_12px_rgba(180,83,9,0.18)] max-sm:text-[12px]"
          data-testid="warning"
        >
          ⚠️ {warning}
        </p>
      )}
      <div className="flex max-w-full items-center gap-2">
        {hint && (
          <p
            key={hint}
            className="animate-pop rounded-full bg-white/85 px-3 py-1 text-[12px] text-muted shadow-[0_2px_10px_rgba(15,23,42,0.06)] backdrop-blur max-sm:rounded-xl max-sm:text-center max-sm:text-[11px]"
            data-testid="hint"
          >
            {hint}
          </p>
        )}
        <ExactEntry />
      </div>
      {(showSelection || showPencil || measureTool || hatching || ground) && (
        // Clear of the credit on the left and the pages on the right: a long bar goes on two lines.
        <div className="float xmas-frame pointer-events-auto flex max-w-[calc(100%-400px)] flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 rounded-2xl px-3 py-2 max-sm:max-w-full max-sm:gap-2 max-sm:px-2 short:max-w-full" data-testid="context-bar">
          {showSelection ? (
            <SelectionInfo ids={selection} />
          ) : measureTool ? (
            <MeasureOptions tool={measureTool} />
          ) : ground ? (
            <button
              type="button"
              onClick={placeAutomaticGroundLine}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-accent-soft px-3 text-[12.5px] font-medium text-accent outline-none transition-colors hover:bg-accent/20 focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <GroundLineIcon />
              Trazar automática, de lado a lado de la hoja
            </button>
          ) : hatching ? (
            <>
              <HatchOptions angle={hatch.angle} spacing={hatch.spacing} onChange={(patch) => hatchStore.set(patch)} />
              <ColorPicker color={pencil.color} onChange={(color) => appStore.set({ pencil: { ...pencil, color } })} />
            </>
          ) : (
            <>
              <PencilPicker pencil={pencil} onChange={(p) => appStore.set({ pencil: p })} />
              {(tool === 'compass' || tool === 'arc') && (
                <>
                  <Divider />
                  <CompassOptions tool={tool} />
                </>
              )}
              {tool === 'conic' && (
                <>
                  <Divider />
                  <ConicOptions />
                </>
              )}
              {instrument && (
                <>
                  <Divider />
                  <Tooltip label="Darle la vuelta, como el de verdad" shortcut={shortcutLabel(flipKey)} side="top">
                    <TextButton icon={<FlipVertical2 size={14} />} onClick={() => flipInstrument(instrument)}>
                      Voltear
                    </TextButton>
                  </Tooltip>
                  <TextButton icon={<EyeOff size={14} />} onClick={() => hideInstrument(instrument)}>
                    Quitar {instrument === 'escuadra' ? 'escuadra' : 'cartabón'}
                  </TextButton>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
