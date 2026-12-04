import type { Element, Root, RootContent } from 'hast'
import { resolveMarkdownPostLink } from './article-references'

const heading = 'font-weight:650;line-height:1.45;color:var(--post-heading, #202124);'
const cell = 'border:1px solid var(--post-border, #d7dde0);padding:6px 8px;vertical-align:top;white-space:normal;overflow-wrap:anywhere;'
const list = 'margin:12px 0 18px;padding-left:1.6em;'
const styles: Record<string, string> = {
  p: 'margin:0 0 16px;font-size:16px;line-height:1.8;color:var(--post-text, #303438);',
  h1: heading + 'font-size:24px;margin:30px 0 14px;',
  h2: heading + 'font-size:21px;margin:28px 0 12px;',
  h3: heading + 'font-size:18px;margin:22px 0 10px;',
  h4: heading + 'font-size:16px;margin:20px 0 8px;',
  h5: heading + 'font-size:16px;margin:16px 0 6px;',
  h6: heading + 'font-size:15px;margin:16px 0 6px;',
  a: 'color:var(--post-link, #285e85);text-decoration:underline;',
  blockquote: 'margin:16px 0;padding:8px 14px;border-left:3px solid var(--post-accent, #72978a);background:var(--post-quote, #f3f6f5);',
  ul: list + 'list-style-type:disc;',
  ol: list + 'list-style-type:decimal;',
  li: 'margin:5px 0;line-height:1.75;',
  pre: 'margin:16px 0;padding:12px 14px;background:var(--post-code-bg, #f4f5f6);color:var(--post-code, #27303a);border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;',
  code: 'font-family:Menlo,Consolas,monospace;font-size:0.9em;color:var(--post-code, #364456);background:var(--post-code-bg, #f4f5f6);',
  table: 'display:table;width:100%;max-width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;line-height:1.55;',
  th: cell + 'text-align:left;background:var(--post-table-head, #eef2f3);font-weight:bold;',
  td: cell,
  img: 'max-width:100%;height:auto;vertical-align:middle;',
  figure: 'margin:18px 0;',
  figcaption: 'margin-top:6px;text-align:center;color:var(--post-muted, #525b60);font-size:14px;',
  hr: 'border:0;border-top:1px solid var(--post-border, #d7dde0);margin:24px 0;',
  strong: 'font-weight:bold;',
  em: 'font-style:italic;',
}

// Keep essential styles on the selected HTML fragment when it is pasted elsewhere.
export function articleStyle(links?: { postUrls: ReadonlyMap<string, string>, siteUrl: string }) {
  return (tree: Root) => {
    function visit(node: RootContent, parent?: Element) {
      if (node.type !== 'element') return
      const classes = node.properties.className
      if (Array.isArray(classes) && classes.some(c => c === 'katex' || c === 'katex-display')) return
      if (links && node.tagName === 'a' && typeof node.properties.href === 'string') {
        node.properties.href = resolveMarkdownPostLink(node.properties.href, links.postUrls, links.siteUrl)
      }
      if (node.tagName === 'img' && typeof node.properties.src === 'string') {
        node.properties.src = node.properties.src.replace(/^(?:\.\.?\/)*assets\/images\//, '/assets/images/')
      }
      let style = styles[node.tagName]
      if (parent?.tagName === 'pre' && node.tagName === 'code') {
        style += 'padding:0;white-space:inherit;background:transparent;'
      }
      if (style) node.properties.style = style + (node.properties.style ?? '')
      node.children.forEach(child => visit(child, node))
    }
    tree.children.forEach(child => visit(child))
  }
}
