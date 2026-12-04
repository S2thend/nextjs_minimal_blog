'use client'

import { useId, useRef, useState } from 'react'

export function CiteButton({ attribution, bibtexFields }: {
  attribution: string
  bibtexFields: string
}) {
  const panelId = useId()
  const preview = useRef<HTMLTextAreaElement>(null)
  const [url, setUrl] = useState('')
  const [format, setFormat] = useState('text')
  const [status, setStatus] = useState('')
  const citation = format === 'text'
    ? `${attribution} ${url}`
    : `${bibtexFields}\n  url = {${url}}\n}`

  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(citation)
      setStatus('Copied.')
    } catch {
      preview.current?.focus()
      preview.current?.select()
      setStatus('Citation selected. Use your device’s Copy command.')
    }
  }

  return (
    <div className="mt-3">
      <button type="button" aria-expanded={Boolean(url)} aria-controls={panelId}
        className="cite-trigger"
        onClick={() => {
          setStatus('')
          setUrl(url ? '' : new URL(window.location.pathname, window.location.origin).href)
        }}>
        <span aria-hidden="true" className="cite-mark">“</span>
        Cite this post
      </button>
      <div id={panelId} hidden={!url} className="mt-2 rounded-md border border-neutral-300 p-3">
        <label className="flex items-center gap-2">
          Citation format
          <select value={format} onChange={event => {
            setFormat(event.target.value)
            setStatus('')
          }}>
            <option value="text">Plain text</option>
            <option value="bibtex">BibTeX</option>
          </select>
        </label>
        <textarea ref={preview} readOnly aria-label="Citation" value={citation}
          rows={format === 'text' ? 3 : 8}
          className="my-2 block w-full rounded border border-neutral-300 p-2" />
        <button type="button" onClick={copyCitation}
          className="min-h-11 cursor-pointer rounded bg-neutral-800 px-3 text-white">
          Copy citation
        </button>
        <span role="status" className="ml-2">{status}</span>
      </div>
    </div>
  )
}
