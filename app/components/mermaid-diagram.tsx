'use client'

import { useEffect, useState } from 'react'
import type { MermaidConfig } from 'mermaid'

let diagramNumber = 0
let lastTheme: boolean | undefined
// Mermaid configuration is global. Finish each render before changing its theme.
let pending = Promise.resolve()

function diagramConfig(dark: boolean): MermaidConfig {
  const text = dark ? '#edf4f0' : '#182d25'
  const line = dark ? '#abc7b9' : '#476455'
  const surface = dark ? '#202422' : '#ffffff'
  const responsiveSize = { useMaxWidth: true }
  return {
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    theme: 'base',
    themeVariables: {
      darkMode: dark, background: surface, edgeLabelBackground: surface,
      primaryColor: dark ? '#32483d' : '#e3f1e9',
      secondaryColor: dark ? '#314452' : '#e6eff7',
      tertiaryColor: dark ? '#333c37' : '#f2f5f3',
      primaryTextColor: text, secondaryTextColor: text, tertiaryTextColor: text,
      primaryBorderColor: line, secondaryBorderColor: line, tertiaryBorderColor: line,
      lineColor: line, arrowheadColor: line,
      attributeBackgroundColorOdd: dark ? '#32483d' : '#e3f1e9',
      attributeBackgroundColorEven: dark ? '#293831' : '#f2f5f3',
    },
    flowchart: responsiveSize, sequence: responsiveSize, class: responsiveSize,
    er: responsiveSize, block: responsiveSize,
  }
}

export function MermaidDiagram({ source }: { source: string }) {
  const [diagram, setDiagram] = useState<{ svg: string; dark: boolean }>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    let revision = 0
    function draw() {
      const current = ++revision
      pending = pending.then(async () => {
        if (current !== revision) return
        try {
          const { default: mermaid } = await import('mermaid')
          if (current !== revision) return
          const dark = preference.matches
          if (lastTheme !== dark) {
            mermaid.initialize(diagramConfig(dark))
            lastTheme = dark
          }
          const { svg } = await mermaid.render(`post-diagram-${++diagramNumber}`, source)
          if (current === revision) {
            setDiagram({ svg, dark })
            setFailed(false)
          }
        } catch {
          if (current === revision) {
            setDiagram(undefined)
            setFailed(true)
          }
        }
      })
    }
    draw()
    preference.addEventListener('change', draw)
    return () => {
      revision++
      preference.removeEventListener('change', draw)
    }
  }, [source])

  return (
    <figure className="post-diagram" aria-label="Mermaid diagram">
      {diagram
        ? <div style={{ backgroundColor: diagram.dark ? '#202422' : '#ffffff' }}
            dangerouslySetInnerHTML={{ __html: diagram.svg }} />
        : <pre><code>{source}</code></pre>}
      {failed && <figcaption>Unable to render this diagram. Its source is shown above.</figcaption>}
    </figure>
  )
}
