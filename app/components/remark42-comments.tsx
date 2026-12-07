'use client'

import { useEffect, useState } from 'react'

type CommentConfig = { host: string, site_id: string, url: string, page_title: string }
type CommentInstance = { destroy(): void }

declare global {
  interface Window {
    remark_config?: CommentConfig
    REMARK42?: {
      createInstance(config: CommentConfig): CommentInstance
    }
  }
}

let widgetScript: Promise<void> | undefined

function loadWidget(config: CommentConfig) {
  window.remark_config = config
  if (!widgetScript) {
    widgetScript = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.type = 'module'
      script.src = config.host + '/web/embed.mjs'
      script.onload = () => resolve()
      script.onerror = () => {
        script.remove()
        widgetScript = undefined
        reject(new Error('Could not load Remark42'))
      }
      document.head.appendChild(script)
    })
  }
  return widgetScript
}

export function Remark42Comments({ host, siteId, url, title }: {
  host: string, siteId: string, url: string, title: string,
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    let instance: CommentInstance | undefined
    const config = { host, site_id: siteId, url, page_title: title }
    setFailed(false)
    function mount() {
      loadWidget(config).then(() => {
        if (!active) return
        if (!window.REMARK42) throw new Error('Remark42 is unavailable')
        instance = window.REMARK42.createInstance(config)
      }).catch(() => {
        if (active) setFailed(true)
      })
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true })
    else mount()
    return () => {
      active = false
      document.removeEventListener('DOMContentLoaded', mount)
      instance?.destroy()
    }
  }, [host, siteId, url, title])

  return (
    <section aria-label="Comments" data-pagefind-ignore className="mt-8">
      <h2 className="text-xl font-semibold">Comments</h2>
      {failed && <p role="status">Comments could not be loaded.</p>}
      <div id="remark42" />
    </section>
  )
}
