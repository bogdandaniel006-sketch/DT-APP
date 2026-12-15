import { GREEK, NAME_MARKS } from '../geometry/dihedral'
import { Popover } from './ui/Popover'

/**
 * In dihedral mode, beside a name box: Greek letters to name planes (α, β, γ…) and the marks of
 * their traces (α', α'', α₁, α₂). A letter picked is added to the end of the name.
 */
export const GreekPicker = ({ onPick, side = 'top' }: { onPick: (text: string) => void; side?: 'top' | 'bottom' }) => (
  <Popover
    side={side}
    trigger={({ open, toggle }) => (
      <button
        type="button"
        onClick={toggle}
        aria-label="Letras griegas para nombrar planos"
        title="Letras griegas para nombrar planos"
        className={`h-7 shrink-0 rounded-md px-1.5 text-[13px] font-semibold normal-case tracking-normal outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${
          open ? 'bg-accent text-white' : 'bg-accent-soft text-accent hover:bg-accent/20'
        }`}
      >
        αβ
      </button>
    )}
  >
    {(close) => (
      <div className="w-[15.5rem] p-1">
        <p className="px-1 pb-1 text-[11px] font-medium uppercase tracking-wider text-faint">Planos</p>
        <div className="grid grid-cols-8 gap-0.5">
          {GREEK.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => onPick(ch)}
              className="grid h-7 place-items-center rounded-md text-[15px] text-ink outline-none transition-colors hover:bg-accent-soft hover:text-accent focus-visible:bg-accent-soft"
            >
              {ch}
            </button>
          ))}
        </div>
        <p className="px-1 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-faint">Trazas</p>
        <div className="flex gap-0.5">
          {NAME_MARKS.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => onPick(ch)}
              className="grid h-7 min-w-8 place-items-center rounded-md px-1.5 text-[15px] text-ink outline-none transition-colors hover:bg-accent-soft hover:text-accent focus-visible:bg-accent-soft"
            >
              {ch}
            </button>
          ))}
          <button
            type="button"
            onClick={close}
            className="ml-auto h-7 rounded-md px-2 text-[12px] font-medium text-muted outline-none hover:text-ink"
          >
            Listo
          </button>
        </div>
      </div>
    )}
  </Popover>
)
