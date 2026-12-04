import type { Element, Root, RootContent } from 'hast'

function textContent(node: RootContent): string {
  if (node.type === 'text') return node.value
  if (node.type === 'element') return node.children.map(textContent).join('')
  return ''
}

export function headingIds() {
  return (tree: Root) => {
    const used = new Set<string>()
    function visit(node: RootContent) {
      if (node.type !== 'element') return
      if (/^h[1-6]$/.test(node.tagName) && !node.properties.id) {
        const base = textContent(node).normalize('NFC').trim().toLowerCase()
          .replace(/&/g, 'and').replace(/[^\p{L}\p{N}\p{M}_\s-]/gu, '')
          .replace(/[\s-]+/g, '-') || 'section'
        let id = base
        let suffix = 2
        while (used.has(id)) id = `${base}-${suffix++}`
        used.add(id)
        node.properties.id = id
        const link: Element = {
          type: 'element', tagName: 'a', children: [],
          properties: { href: '#' + encodeURIComponent(id), className: ['anchor'], ariaLabel: textContent(node) }
        }
        node.children.unshift(link)
      }
      node.children.forEach(visit)
    }
    tree.children.forEach(visit)
  }
}
