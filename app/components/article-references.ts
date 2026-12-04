import type { Element, RootContent } from 'hast'
import { fromHtml } from 'hast-util-from-html'

// Markdown normally discards raw HTML. Keep image content without enabling
// arbitrary HTML elements, event handlers, or embedded scripts.
export function markdownHtmlImages(_state: unknown, node: { value: string }) {
  const images: Element[] = []
  if (!/<img[\s/>]/i.test(node.value)) return images

  function visit(element: RootContent) {
    if (element.type !== 'element') return
    if (element.tagName === 'img') {
      const { src, alt, title, width, height } = element.properties
      if (typeof src === 'string' && src.trim()) {
        images.push({
          type: 'element', tagName: 'img', children: [],
          properties: { src, alt: alt ?? '', title, width, height },
        })
      }
      return
    }
    element.children.forEach(visit)
  }
  fromHtml(node.value, { fragment: true }).children.forEach(visit)
  return images
}

export function resolveMarkdownPostLink(href: string, postUrls: ReadonlyMap<string, string>, siteUrl: string) {
  const boundary = href.search(/[?#]/)
  const path = boundary < 0 ? href : href.slice(0, boundary)
  if (!/\.mdx?$/i.test(path)) return href

  try {
    const url = new URL(path, siteUrl)
    if (url.origin !== new URL(siteUrl).origin) return href
    const filename = decodeURIComponent(url.pathname.slice(url.pathname.lastIndexOf('/') + 1))
    const stem = filename.replace(/\.mdx?$/i, '').normalize('NFC')
    const target = postUrls.get(stem)
    return target ? target + href.slice(path.length) : href
  } catch {
    return href
  }
}
