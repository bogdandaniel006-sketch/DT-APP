import { ArrowLeft, File, FolderOpen } from 'lucide-react'
import { newBlankSheet, resumeWorkspace } from '../state/actions'
import { appStore } from '../state/appStore'
import { useStore } from '../state/createStore'
import { reviewSharing } from '../state/sharing'
import { baseName } from '../utils/download'
import { CHRISTMAS } from '../utils/season'
import { ClassesCard, ClassesPanel } from './Classes'
import { ClassNews } from './ClassDesk'
import { Celebration } from './Celebration'
import { ChristmasTree, Garland, MerryChristmas, Present, SantaClaus, SantaHat, Snowflakes, Snowman } from './Christmas'
import { Credit } from './Credit'
import { ExercisesButton } from './Exercises'
import { ThemeToggle } from './ThemeToggle'
import { openPdfDialog } from './TopBar'

/** The blue of the drawing; red at Christmas. */
const LINE = CHRISTMAS ? 'var(--color-accent)' : '#2563EB'

/** A quiet construction drawing: a triangle, its circumcircle and a few helper arcs; at Christmas the triangle wears a hat. */
const Illustration = () => (
  <span className="relative mb-9">
  <svg width="180" height="132" viewBox="0 0 180 132" fill="none" aria-hidden className="text-ink">
    <circle cx="90" cy="72" r="52" stroke={LINE} strokeOpacity="0.22" strokeDasharray="3 4" />
    <path d="M38 98 142 98 90 20Z" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M90 20 90 98" stroke={LINE} strokeOpacity="0.5" strokeDasharray="2 3" />
    <path d="M84 98h6v-6" stroke={LINE} strokeWidth="1.2" />
    <path d="M58 84a40 40 0 0 1 64 0" stroke={LINE} strokeOpacity="0.55" />
    <circle cx="38" cy="98" r="2.6" fill="var(--color-white)" stroke={LINE} strokeWidth="1.4" />
    <circle cx="142" cy="98" r="2.6" fill="var(--color-white)" stroke={LINE} strokeWidth="1.4" />
    <circle cx="90" cy="20" r="2.6" fill="var(--color-white)" stroke={LINE} strokeWidth="1.4" />
    <circle cx="90" cy="72" r="1.8" fill={LINE} />
  </svg>
  <SantaHat className="absolute left-[74px] -top-[12px] w-[40px] -rotate-[10deg]" />
  </span>
)

export const StartScreen = () => {
  const phase = useStore(appStore, (s) => s.phase)
  const error = useStore(appStore, (s) => s.error)
  const fileName = useStore(appStore, (s) => s.fileName)
  const loading = phase === 'loading'

  return (
    <main className="desk relative h-full overflow-y-auto">
      {/* Christmas: a garland at the top, snowflakes in the gaps, a tree with presents, a snowman and Santa, all behind the rest. */}
      <Garland />
      <Snowflakes />
      <ChristmasTree className="absolute bottom-4 left-3 w-16 md:bottom-5 md:left-6 md:w-36" />
      <Present className="absolute bottom-5 left-40 hidden w-12 md:block" />
      <Present className="absolute bottom-5 left-[13.5rem] hidden w-9 md:block" box="#C81D2A" />
      <SantaClaus className="absolute bottom-8 right-44 hidden w-24 lg:block" />
      <Snowman className="absolute bottom-4 right-3 w-14 md:bottom-5 md:right-8 md:w-28" />
      <ThemeToggle className="absolute right-3 top-3 z-10" />
      {/* The desk on the left, the classes beside it; one under the other when there is no room. */}
      <div className="relative flex min-h-full flex-col items-center justify-center gap-10 px-6 py-12 lg:flex-row lg:gap-20">
        <div className="flex flex-col items-center text-center animate-pop">
          <Illustration />
          <h1 className="text-[30px] font-semibold tracking-[-0.025em] text-ink">Tu mesa de dibujo técnico</h1>
          <Credit className="mt-3 text-[24px] tracking-[-0.02em]" />
          <Celebration className="mt-3 px-3.5 py-1 text-[15px]" />
          <MerryChristmas className="mt-4 text-[34px] leading-none max-sm:text-[28px]" />
          <button
            type="button"
            onClick={() => void openPdfDialog()}
            disabled={loading}
            className="xmas-frame mt-8 flex h-12 items-center gap-2.5 rounded-2xl bg-white px-6 text-[15px] font-medium text-ink shadow-[var(--shadow-float)] outline-none transition-all duration-200 hover:-translate-y-px hover:shadow-[var(--shadow-float-hover)] focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-60"
          >
            <FolderOpen size={18} className="text-accent" />
            {loading ? 'Abriendo…' : 'Abrir PDF o imagen'}
          </button>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => void newBlankSheet()}
              disabled={loading}
              className="xmas-frame flex h-12 items-center gap-2.5 rounded-2xl bg-white px-6 text-[15px] font-medium text-ink shadow-[var(--shadow-float)] outline-none transition-all duration-200 hover:-translate-y-px hover:shadow-[var(--shadow-float-hover)] focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-60"
            >
              <File size={18} className="text-accent" />
              Hoja en blanco
            </button>
          </div>
          <ExercisesButton variant="start" />
          {fileName && !loading && (
            <button
              type="button"
              onClick={() => void resumeWorkspace()}
              className="mt-3 flex h-9 max-w-[80vw] items-center gap-1.5 rounded-xl px-3 text-[13px] font-medium text-accent outline-none transition-colors hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <ArrowLeft size={15} className="shrink-0" />
              <span className="truncate">Volver a {baseName(fileName)}</span>
            </button>
          )}
          <p className="mt-4 text-[13px] text-muted">Abre un PDF, una imagen o un proyecto (.lamina), o pega una imagen con Ctrl + V.</p>
          {error && <p className="mt-4 text-[13px] text-red-600">{error}</p>}
          <button
            type="button"
            onClick={reviewSharing}
            className="mt-6 text-[11.5px] text-faint underline-offset-2 outline-none hover:text-muted hover:underline focus-visible:underline"
          >
            Privacidad
          </button>
        </div>
        <ClassesCard />
      </div>
      <ClassesPanel />
      <ClassNews place="start" />
    </main>
  )
}
