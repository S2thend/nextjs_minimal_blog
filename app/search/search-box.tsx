'use client'

import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    PagefindUI: new (options: {
      element: HTMLElement
      bundlePath: string
      showImages: boolean
    }) => { destroy(): void }
  }
}

export default function SearchBox() {
  const container = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!ready || !container.current) return
    const search = new window.PagefindUI({
      element: container.current,
      bundlePath: '/pagefind/',
      showImages: false,
    })
    return () => search.destroy()
  }, [ready])

  return (
    <>
      <link rel="stylesheet" href="/pagefind/pagefind-ui.css" />
      <div id="post-search" ref={container} />
      {failed && <p role="alert">Search could not load. Please try again later.</p>}
      <noscript>Enable JavaScript to search the posts.</noscript>
      <Script src="/pagefind/pagefind-ui.js" onReady={() => setReady(true)} onError={() => setFailed(true)} />
    </>
  )
}
