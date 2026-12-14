import { CHRISTMAS } from '../utils/season'
import { SantaHat } from './Christmas'

/** The set square of Lámina; at Christmas in red, with a Santa hat on its top corner. */
export const Logo = () => (
  <div className="flex items-center gap-2 select-none">
    <span className="relative">
      <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden className={CHRISTMAS ? 'text-accent' : 'text-[#2563EB]'}>
        <path d="M7 25V7l18 18z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M11 21v-6l6 6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <SantaHat className="absolute -left-[7px] -top-[11px] w-[19px] -rotate-[14deg]" />
    </span>
    <span className="text-[14px] font-semibold tracking-[-0.01em] text-ink max-sm:hidden short:hidden">Lámina</span>
  </div>
)
