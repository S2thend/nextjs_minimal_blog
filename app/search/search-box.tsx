'use client'

import Script from 'next/script'
import { observeSearch } from './search-analytics'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { EditionLinks } from 'app/components/edition-links'
import type { SearchTopic } from './topics'

const popularTagCount = 12

declare global {
  interface Window {
    PagefindUI: new (options: {
      element: HTMLElement
      bundlePath: string
      showImages: boolean
    }) => { destroy(): void }
  }
}

export default function SearchBox({ topics, measurementId }: { topics: SearchTopic[]; measurementId: string }) {
  const container = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [selected, setSelected] = useState<SearchTopic | null>(null)
  const [tagFilter, setTagFilter] = useState('')
  const [showAll, setShowAll] = useState(false)
  const query = tagFilter.trim().normalize('NFC').toLowerCase()
  const visibleTopics = query
    ? topics.filter(topic => topic.label.toLowerCase().includes(query))
    : showAll ? topics : topics.slice(0, popularTagCount)

  useEffect(() => {
    if (!ready || !container.current) return
    const search = new window.PagefindUI({
      element: container.current,
      bundlePath: '/pagefind/',
      showImages: false,
    })
    const stopTracking = measurementId ? observeSearch(container.current, measurementId) : undefined
    return () => {
      stopTracking?.()
      search.destroy()
    }
  }, [ready, measurementId])

  return (
    <>
      <link rel="stylesheet" href="/pagefind/pagefind-ui.css" />
      <div id="post-search">
        <div ref={container} onInputCapture={() => setSelected(null)} />
        {topics.length > 0 && (
          <section className="search-topics mt-5" aria-labelledby="search-topics-heading">
            <h2 id="search-topics-heading" className="mb-2 font-semibold">Browse by tag</h2>
            {topics.length > popularTagCount && (
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <input type="search" aria-label="Filter tags" placeholder="Filter tags"
                  className="min-w-0 max-w-full rounded border px-3 py-2" value={tagFilter}
                  onChange={event => {
                    setTagFilter(event.target.value)
                    setSelected(null)
                  }} />
                {!query && (
                  <button type="button" aria-expanded={showAll} aria-controls="tag-options"
                    onClick={() => {
                      setShowAll(!showAll)
                      setSelected(null)
                    }}>
                    {showAll ? 'Show popular tags' : `Show all ${topics.length} tags`}
                  </button>
                )}
              </div>
            )}
            <div id="tag-options" className="flex max-h-64 flex-wrap gap-2 overflow-y-auto p-1">
              {visibleTopics.map(topic => (
                <button key={topic.label} type="button" aria-pressed={selected === topic}
                  aria-controls="tag-results" onClick={() => setSelected(selected === topic ? null : topic)}>
                  {topic.label} · {topic.posts.length}
                </button>
              ))}
              {visibleTopics.length === 0 && <p role="status">No matching tags.</p>}
            </div>
            <div id="tag-results">
              {selected && (
                <>
                  <h3 className="mt-6 mb-3 font-semibold" aria-live="polite">
                    {selected.label} · {selected.posts.length} {selected.posts.length === 1 ? 'post' : 'posts'}
                  </h3>
                  <ul className="space-y-3">
                    {selected.posts.map(post => (
                      <li key={post.href}>
                        <Link href={post.href} className="font-medium hover:underline">{post.title}</Link>
                        <EditionLinks editions={post.editions} />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}
      </div>
      {failed && <p role="alert">Search could not load. Please try again later.</p>}
      <noscript>Enable JavaScript to search the posts.</noscript>
      <Script src="/pagefind/pagefind-ui.js" onReady={() => setReady(true)} onError={() => setFailed(true)} />
    </>
  )
}
