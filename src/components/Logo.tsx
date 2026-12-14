import { CHRISTMAS } from '../utils/season'
import { ChristmasLogo } from './Christmas'

/** The set square of Lámina; at Christmas wearing a Santa hat over its top corner. */
export const Logo = () => (
  <div className="flex items-center gap-2 select-none">
    {CHRISTMAS ? (
      <ChristmasLogo />
    ) : (
      <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden>
        <path d="M7 25V7l18 18z" fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M11 21v-6l6 6z" fill="none" stroke="#2563EB" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    )}
    <span className="text-[14px] font-semibold tracking-[-0.01em] text-ink max-sm:hidden short:hidden">Lámina</span>
  </div>
)
