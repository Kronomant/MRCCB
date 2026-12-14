import { useCallback, useEffect } from 'react'
import { useBeforeUnload, useBlocker } from 'react-router-dom'

/** Protect edits when leaving a screen, in addition to the form's own close action. */
export const useUnsavedChanges = (dirty: boolean) => {
  const blocker = useBlocker(dirty)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm('Descartar as alterações não salvas e sair desta tela?')) blocker.proceed()
    else blocker.reset()
  }, [blocker])
  useBeforeUnload(
    useCallback(
      (event) => {
        if (!dirty) return
        event.preventDefault()
        event.returnValue = ''
      },
      [dirty]
    )
  )
}
