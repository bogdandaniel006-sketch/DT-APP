import { useEffect, useState, type DragEvent } from 'react'
import { Workspace } from './canvas/Workspace'
import { ConsentNotice } from './components/ConsentNotice'
import { ContextBar } from './components/ContextBar'
import { ChristmasTree, Snowman } from './components/Christmas'
import { Credit } from './components/Credit'
import { PageNav } from './components/PageNav'
import { StartScreen } from './components/StartScreen'
import { TabBar } from './components/TabBar'
import { Toolbar } from './components/Toolbar'
import { TopBar } from './components/TopBar'
import { TouchHelp, TouchOffer } from './components/TouchHelp'
import { ClassesTip, openInvite } from './components/Classes'
import { ClassNews, PupilSendBar, SendWindow, useClassNews } from './components/ClassDesk'
import { useAutosave } from './hooks/useAutosave'
import { useKeyboard } from './hooks/useKeyboard'
import { useLockBrowserView } from './hooks/useLockBrowserView'
import { loadPdfFile, openFromPanel, openHandedProject, restoreLastSession } from './state/actions'
import { appStore } from './state/appStore'
import { useStore } from './state/createStore'
import { copySelection, pasteText } from './state/clipboard'
import { watchDrawing } from './state/sharing'

const droppedFile = (e: DragEvent) =>
  [...e.dataTransfer.files].find(
    (f) => f.type === 'application/pdf' || f.type.startsWith('image/') || /\.(pdf|lamina|html)$/i.test(f.name),
  )

/** Files handed over by the system when a .lamina is opened with the installed app. */
interface LaunchQueue {
  setConsumer(consumer: (params: { files?: readonly { getFile(): Promise<File> }[] }) => void): void
}

export const App = () => {
  const phase = useStore(appStore, (s) => s.phase)
  const error = useStore(appStore, (s) => s.error)
  const [hasWorkspace, setHasWorkspace] = useState(false)
  useAutosave()
  useLockBrowserView()
  useClassNews()
  useEffect(watchDrawing, [])

  useEffect(() => {
    // Files opened from the system come after the documents of the last visit, on top of them.
    void restoreLastSession().then(() => {
      void openHandedProject()
      void openFromPanel()
      openInvite()
      const queue = (window as { launchQueue?: LaunchQueue }).launchQueue
      queue?.setConsumer((params) => {
        void (async () => {
          for (const handle of params.files ?? []) await loadPdfFile(await handle.getFile())
        })()
      })
    })
  }, [])

  // Ctrl+C / Ctrl+X take the selected strokes; Ctrl+V pastes them, or opens a picture copied since,
  // from the start screen or from the desk. Boxes being typed in keep their own copy and paste.
  useEffect(() => {
    const typing = (e: Event) =>
      e.target instanceof HTMLElement && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName))
    const onCopy = (e: ClipboardEvent) => {
      if (typing(e) || appStore.get().phase !== 'ready' || !e.clipboardData) return
      if (copySelection(e.clipboardData, e.type === 'cut')) e.preventDefault()
    }
    const onPaste = (e: ClipboardEvent) => {
      if (typing(e)) return
      if (appStore.get().phase === 'ready' && pasteText(e.clipboardData?.getData('text/plain') ?? '')) {
        e.preventDefault()
        return
      }
      const image = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'))
      if (!image) return
      e.preventDefault()
      const extension = image.type.split('/')[1]?.replace('jpeg', 'jpg') ?? 'png'
      void loadPdfFile(new File([image], `Imagen pegada.${extension}`, { type: image.type }))
    }
    window.addEventListener('copy', onCopy)
    window.addEventListener('cut', onCopy)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('copy', onCopy)
      window.removeEventListener('cut', onCopy)
      window.removeEventListener('paste', onPaste)
    }
  }, [])

  useEffect(() => {
    if (phase === 'ready') setHasWorkspace(true)
    else if (phase === 'start') setHasWorkspace(false)
  }, [phase])

  const ready = hasWorkspace && (phase === 'ready' || phase === 'loading')
  const spaceDown = useKeyboard(ready)

  // Error after the workspace exists (e.g. opening a broken file): show briefly.
  useEffect(() => {
    if (!error || !ready) return
    const t = setTimeout(() => appStore.set({ error: null }), 4000)
    return () => clearTimeout(t)
  }, [error, ready])

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    const file = droppedFile(e)
    if (file) void loadPdfFile(file)
  }

  if (phase === 'boot')
    return (
      <div className="desk flex h-full items-end justify-center pb-7">
        <Credit className="text-[13px] opacity-75" />
      </div>
    )

  return (
    <div className="flex h-full flex-col overflow-clip" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      {ready ? (
        <>
          <TopBar />
          <TabBar />
          <div className="relative min-h-0 flex-1 overflow-clip">
            <Workspace spaceDown={spaceDown} />
            <Toolbar />
            <ContextBar />
            <PageNav />
            <TouchHelp />
            <TouchOffer />
            <ClassesTip />
            <PupilSendBar />
            <ClassNews place="desk" />
            <SendWindow />
            <div className="pointer-events-none absolute bottom-4 left-5 z-10 hidden items-end gap-1.5 sm:flex short:hidden">
              <Credit className="text-[12.5px] opacity-75" />
              <ChristmasTree className="-mb-0.5 w-5" />
              <Snowman className="-mb-0.5 w-4" />
            </div>
            {error && (
              <div className="animate-rise float absolute left-1/2 top-4 z-40 -translate-x-1/2 rounded-xl px-4 py-2 text-[13px] text-red-600">
                {error}
              </div>
            )}
          </div>
        </>
      ) : (
        <StartScreen />
      )}
      <ConsentNotice />
    </div>
  )
}
