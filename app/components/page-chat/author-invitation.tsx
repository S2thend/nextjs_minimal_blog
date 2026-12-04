'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './chat.module.css'

const question = 'Who is the author and what kind of work do they do?'
const dismissedKey = 'page-chat:author-invitation-dismissed'

export function AuthorInvitation({ active, ask, restoreFocus }: { active: boolean; ask: (question: string) => void; restoreFocus: () => void }) {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const shownBefore = useRef(false)

  useEffect(() => {
    if (!active) {
      setVisible(false)
      setHovered(false)
      setFocused(false)
      return
    }
    if (dismissed || hovered || focused) return
    try { if (sessionStorage.getItem(dismissedKey)) return } catch { /* Storage is optional. */ }
    const delay = visible ? 12000 : shownBefore.current ? 90000 : 8000
    const timer = window.setTimeout(() => {
      if (!visible) shownBefore.current = true
      setVisible(!visible)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [active, visible, dismissed, hovered, focused])

  function dismiss() {
    setDismissed(true)
    try { sessionStorage.setItem(dismissedKey, '1') } catch { /* Keep the in-memory dismissal. */ }
  }
  if (!active || !visible || dismissed) return null
  return (
    <div className={styles.invitation} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={event => setFocused(event.currentTarget.contains(event.relatedTarget))}
      onKeyDown={event => { if (event.key === 'Escape') { dismiss(); restoreFocus() } }}>
      <button type="button" className={styles.inviteAsk} aria-haspopup="dialog"
        onClick={() => { dismiss(); ask(question) }}>{question}</button>
      <button type="button" className={styles.inviteDismiss} aria-label="Dismiss author suggestion"
        onClick={() => { dismiss(); restoreFocus() }}>×</button>
    </div>
  )
}
