'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { pageTitle, readSelection, type Scope, type Turn } from './context'
import { answerQuestion, summarizeAll } from './answer'
import styles from './chat.module.css'

type Props = { initialRange: Range | null; initialHistory: Turn[]; takeStarter: () => string | undefined; save: (turns: Turn[]) => void; close: () => void }

export default function ChatPanel({ initialRange, initialHistory, takeStarter, save, close }: Props) {
  const [history, setHistory] = useState(initialHistory)
  const [selection, setSelection] = useState(() => readSelection(initialRange))
  const [scope, setScope] = useState<Scope | 'summary'>('page')
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const hasArticle = Boolean(document.querySelector('main article.prose'))
  useEffect(() => {
    input.current?.focus({ preventScroll: true })
    function updateSelection() {
      const quote = readSelection()
      if (quote?.text) setSelection(quote)
    }
    document.addEventListener('selectionchange', updateSelection)
    // Consume the click only after mount so Strict Mode's setup/cleanup replay cannot submit twice.
    const timer = window.setTimeout(() => {
      const question = takeStarter()
      if (!question) return
      setScope('author')
      setDraft(question)
      void send(question, 'author')
    }, 0)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('selectionchange', updateSelection)
      request.current?.abort()
    }
  }, [])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [history, pending, error])
  async function send(question: string, source: typeof scope) {
    if (request.current) return
    if (!question) return
    const controller = new AbortController()
    request.current = controller
    setPending(question)
    setStatus('Preparing…')
    setError('')
    const progress = (s: string) => { if (!controller.signal.aborted) setStatus(s) }
    try {
      const turn = source === 'summary'
        ? await summarizeAll(question, controller.signal, progress)
        : await answerQuestion(question, source, selection, history, controller.signal, progress)
      if (controller.signal.aborted) return
      const next = [...history, turn]
      save(next)
      setHistory(next)
      setDraft('')
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error && e.name === 'TimeoutError'
        ? 'The worker timed out. Your question is ready to retry.' : e instanceof Error ? e.message : 'Request failed. Please try again.')
    } finally {
      if (!controller.signal.aborted) {
        request.current = null
        setPending('')
        setStatus('')
        input.current?.focus()
      }
    }
  }
  function stopRequest() {
    request.current?.abort()
    request.current = null
    setPending('')
  }
  function clearChat() {
    stopRequest()
    save([])
    setHistory([])
    if (pending) setDraft('')
    setError('')
    setStatus('Conversation cleared.')
    input.current?.focus()
  }
  return (
    <section role="dialog" aria-labelledby="page-chat-title" className={styles.panel}
      onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); close() } }}>
      <header className={styles.header}>
        <div><h2 id="page-chat-title">Ask this page</h2><p title={pageTitle()}>{pageTitle()}</p></div>
        <button type="button" className={styles.clear} onClick={clearChat}
          disabled={!history.length && !pending && !error}>Clear chat</button>
        <button type="button" onClick={close} className={styles.close} aria-label="Close chat">×</button>
      </header>
      <div ref={log} className={styles.log} role="log" aria-label="Conversation">
        {history.map((turn, i) => <div className={styles.turn} key={i}>
          <p className={styles.question}>{turn.question}</p>
          <p className={styles.answer}>{turn.answer}</p>
          {turn.sources.length > 0 && <details className={styles.references}>
            <summary>{turn.coverage}</summary>
            {[...new Map(turn.sources.map(p => [p.href, p])).values()].map(p =>
              <Link key={p.href} href={p.href}>{p.label}</Link>)}
          </details>}
        </div>)}
        {pending && <p className={styles.question}>{pending}</p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </div>
      <form onSubmit={event => {
        event.preventDefault()
        void send(draft.trim() || (scope === 'summary' ? 'Summarize this entire article in its original language.' : ''), scope)
      }} className={styles.form}>
        <label className={styles.scope}>Source
          <select value={scope} disabled={Boolean(pending)} onChange={e => { setScope(e.target.value as typeof scope); setError('') }}>
            <option value="page">This page</option><option value="site">Search all posts</option>
            <option value="author">About the author</option>
            <option value="none">Question only</option>
            {hasArticle && <option value="summary">Full article summary · multiple requests</option>}
          </select>
        </label>
        {scope === 'page' && selection && <div className={styles.quote}>
          <span title={selection.text}>{selection.text}</span>
          <button type="button" disabled={Boolean(pending)} onClick={() => setSelection(null)} aria-label="Remove quoted selection">×</button>
        </div>}
        <textarea ref={input} rows={2} value={draft} readOnly={Boolean(pending)} aria-label="Your question"
          placeholder={scope === 'summary' ? 'Optional focus for the summary…' : 'Ask a question…'}
          onChange={e => setDraft(e.target.value)} onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault(); e.currentTarget.form?.requestSubmit()
            }
          }} />
        <p className={styles.note}>Sending shares your question and included context with AI Horde community workers.</p>
        <div className={styles.actions}><span role="status">{status}</span>
          {pending ? <button type="button" onClick={() => { stopRequest(); setStatus('Cancelled.') }}>Cancel</button>
            : <button type="submit" disabled={!draft.trim() && scope !== 'summary'}>{scope === 'summary' ? 'Summarize' : 'Send'}</button>}
        </div>
      </form>
    </section>
  )
}
