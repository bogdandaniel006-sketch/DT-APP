import { Keyboard, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../state/createStore'
import { reviewSharing } from '../state/sharing'
import {
  SHORTCUT_ACTIONS,
  isBindable,
  isDefaultShortcuts,
  resetShortcuts,
  setShortcut,
  shortcutLabel,
  shortcutStore,
  type ShortcutId,
} from '../state/shortcuts'
import { isComputer, setTouch, touchStore } from '../utils/device'
import { IconButton } from './ui/IconButton'
import { Popover } from './ui/Popover'

interface Control {
  keys: string
  action: string
}

/** Controls that are the same for everyone: modifiers, mouse and system-like combinations. */
const FIXED: { title: string; controls: Control[] }[] = [
  {
    title: 'Dibujo',
    controls: [
      { keys: 'Shift', action: 'Bloquea el ángulo cada 15° al trazar o mover un extremo' },
      { keys: 'Ctrl + arrastrar extremo', action: 'Alarga la línea sin cambiar su dirección' },
      { keys: 'Número + Intro', action: 'Medida exacta mientras trazas: longitud, radio, ángulo o distancia de la paralela' },
      { keys: 'Alt', action: 'Perpendicular y paralela hacia los dos lados; mueve la escuadra o el cartabón sin enganche' },
      { keys: 'Esc · clic derecho', action: 'Cancela el trazo en curso' },
      { keys: 'Intro · ⇧ Intro', action: 'Texto: Intro lo coloca; Shift + Intro baja a la línea siguiente' },
    ],
  },
  {
    title: 'Selección',
    controls: [
      { keys: 'Shift + clic', action: 'Añade o quita un trazo de la selección' },
      { keys: 'Arrastrar', action: 'Selecciona varios trazos con un recuadro' },
      { keys: 'Ctrl C · Ctrl X', action: 'Copia o corta los trazos seleccionados' },
      { keys: 'Ctrl V', action: 'Pega los trazos donde está el cursor, también en otra pestaña' },
      { keys: 'Ctrl D', action: 'Duplica los trazos seleccionados' },
      { keys: 'Supr', action: 'Borra la selección; sin selección, herramienta Borrar' },
    ],
  },
  {
    title: 'Vista',
    controls: [
      { keys: 'Rueda', action: 'Desplaza la lámina' },
      { keys: 'Shift + rueda', action: 'Desplaza hacia los lados' },
      { keys: 'Ctrl + rueda', action: 'Zoom en el cursor' },
      { keys: 'Espacio + arrastrar', action: 'Mueve la lámina (también con el botón central)' },
      { keys: 'Ctrl 0', action: 'Ajustar página' },
      { keys: 'Ctrl 1', action: 'Zoom al 100%' },
      { keys: 'Ctrl + · Ctrl −', action: 'Acercar y alejar' },
      { keys: 'Re Pág · Av Pág', action: 'Página anterior y siguiente' },
    ],
  },
  {
    title: 'Archivo',
    controls: [
      { keys: 'Ctrl Z', action: 'Deshacer' },
      { keys: 'Ctrl ⇧ Z · Ctrl Y', action: 'Rehacer' },
      { keys: 'Ctrl O', action: 'Abrir PDF, imagen o proyecto' },
      { keys: 'Ctrl V', action: 'Abre la imagen copiada en una pestaña nueva' },
    ],
  },
]

const KEY_CLASS = 'shrink-0 rounded-[5px] px-1.5 py-px font-sans text-[10.5px] font-semibold'

const GroupTitle = ({ children }: { children: string }) => (
  <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-faint">{children}</p>
)

/** The keys each user chooses: click one and press the new key. */
const Shortcuts = () => {
  const keys = useStore(shortcutStore, (s) => s.keys)
  const [editing, setEditing] = useState<ShortcutId | null>(null)

  // While a key is being chosen, the next key press belongs to this menu alone.
  useEffect(() => {
    if (!editing) return
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (e.key === 'Escape') return setEditing(null)
      const key = e.key.toLowerCase()
      if (e.ctrlKey || e.metaKey || e.altKey || !isBindable(key)) return
      setShortcut(editing, key)
      setEditing(null)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [editing])

  return (
    <section className="pb-1.5">
      <div className="flex items-center justify-between pr-1.5">
        <GroupTitle>Atajos · personalizables</GroupTitle>
        {!isDefaultShortcuts(keys) && (
          <button
            type="button"
            onClick={() => {
              resetShortcuts()
              setEditing(null)
            }}
            className="flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium text-muted outline-none transition-colors hover:bg-black/[0.04] hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <RotateCcw size={11} />
            Restablecer
          </button>
        )}
      </div>
      {SHORTCUT_ACTIONS.map((a) => {
        const active = editing === a.id
        return (
          <div key={a.id} className="flex items-center gap-3 px-2.5 py-0.5 text-[12.5px] leading-snug text-ink">
            <span className="flex-1">{a.label}</span>
            <button
              type="button"
              aria-label={`Cambiar la tecla de ${a.label}`}
              onClick={() => setEditing(active ? null : a.id)}
              className={`${KEY_CLASS} min-w-6 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${
                active ? 'bg-accent text-white' : 'bg-accent-soft text-accent hover:bg-accent/20'
              }`}
            >
              {active ? 'Pulsa una tecla…' : shortcutLabel(keys[a.id])}
            </button>
          </div>
        )
      })}
      <p className="px-2.5 pt-1.5 text-[11.5px] leading-snug text-muted">
        Haz clic en una tecla y pulsa la nueva. Si ya estaba en uso, se intercambian. Se guarda en este navegador.
      </p>
    </section>
  )
}

/**
 * On a computer: the touch controls, for a touch screen or a classroom board it is shown on.
 * Phones and tablets always have them, so there is nothing to choose there.
 */
const TouchSwitch = () => {
  const on = useStore(touchStore, (s) => s.on)
  if (!isComputer) return null
  return (
    <section className="pb-1.5">
      <GroupTitle>Pantalla táctil</GroupTitle>
      <label className="flex cursor-pointer items-start gap-3 px-2.5 py-1 text-[12.5px] leading-snug text-ink">
        <span className="flex-1">
          Controles con los dedos
          <span className="block text-[11.5px] text-muted">Para pantallas y pizarras táctiles: pellizcar para el zoom, dos dedos para mover y deshacer.</span>
        </span>
        <input type="checkbox" checked={on} onChange={(e) => setTouch(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-accent)]" />
      </label>
    </section>
  )
}

/** Every keyboard and mouse control in one place; the single-key shortcuts can be changed. */
export const ControlsMenu = () => (
  <Popover
    align="right"
    trigger={({ open, toggle }) => (
      <IconButton label="Controles" active={open} onClick={toggle}>
        <Keyboard size={18} />
      </IconButton>
    )}
  >
    {(close) => (
      <div className="max-h-[calc(100vh-5rem)] w-80 overflow-y-auto">
        <TouchSwitch />
        <Shortcuts />
        {FIXED.map((g) => (
          <section key={g.title} className="pb-1.5">
            <GroupTitle>{g.title}</GroupTitle>
            {g.controls.map((c) => (
              <div key={c.keys} className="flex items-start gap-3 px-2.5 py-1 text-[12.5px] leading-snug text-ink">
                <span className="flex-1">{c.action}</span>
                <kbd className={`${KEY_CLASS} bg-accent-soft text-accent`}>{c.keys}</kbd>
              </div>
            ))}
          </section>
        ))}
        <button
          type="button"
          onClick={() => {
            close()
            reviewSharing()
          }}
          className="mx-2.5 mb-1 mt-1 text-[11.5px] text-faint underline-offset-2 outline-none hover:text-muted hover:underline focus-visible:underline"
        >
          Privacidad
        </button>
      </div>
    )}
  </Popover>
)
