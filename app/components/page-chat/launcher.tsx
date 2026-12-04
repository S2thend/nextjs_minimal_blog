'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import clawd from './clawd.svg'
import type { Turn } from './context'
import styles from './chat.module.css'

const Panel = dynamic(() => import('./panel'), { ssr: false })

export default function PageChat() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const range = useRef<Range | null>(null)
  const history = useRef(new Map<string, Turn[]>())
  function rememberSelection() {
    const selection = window.getSelection()
    range.current = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null
  }
  function close() {
    setOpen(false)
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }
  return (
    <aside className={styles.widget} aria-label="Page assistant" data-pagefind-ignore>
      {open && <Panel key={path} initialRange={range.current} initialHistory={history.current.get(path) ?? []}
        save={turns => history.current.set(path, turns)} close={close} />}
      <button type="button" ref={trigger} className={styles.launcher} aria-label={open ? 'Close page chat' : 'Ask this page'}
        title="Ask this page" aria-expanded={open} aria-haspopup="dialog" onPointerDown={rememberSelection}
        onClick={event => { if (!event.detail) rememberSelection(); if (open) close(); else setOpen(true) }}>
        <img src={clawd.src} alt="" width="40" height="40" />
      </button>
    </aside>
  )
}
