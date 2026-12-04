'use client'

import { useEffect, useState } from 'react'

let renderer: Promise<typeof import('mermaid')['default']> | undefined
let diagramNumber = 0

function loadRenderer() {
  renderer ??= import('mermaid').then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: 'neutral',
    })
    return mermaid
  }).catch(error => {
    renderer = undefined
    throw error
  })
  return renderer
}

export function MermaidDiagram({ source }: { source: string }) {
  const [svg, setSvg] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    async function draw() {
      try {
        const mermaid = await loadRenderer()
        if (!active) return
        const result = await mermaid.render(`post-diagram-${++diagramNumber}`, source)
        if (active) setSvg(result.svg)
      } catch {
        if (active) setFailed(true)
      }
    }
    void draw()
    return () => { active = false }
  }, [source])

  return (
    <figure className="post-diagram" aria-label="Mermaid diagram">
      {svg
        ? <div dangerouslySetInnerHTML={{ __html: svg }} />
        : <pre><code>{source}</code></pre>}
      {failed && <figcaption>Unable to render this diagram. Its source is shown above.</figcaption>}
    </figure>
  )
}
