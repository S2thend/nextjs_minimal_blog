export type Passage = { label: string; href: string; text: string }
export type Turn = { question: string; answer: string; sources: Passage[]; coverage: string; scope: Scope }
export type Scope = 'page' | 'site' | 'author' | 'none'

function contentRoot() {
  return document.querySelector<HTMLElement>('main article.prose') ?? document.querySelector('main')
}

export function pageTitle() {
  const heading = document.querySelector('main h1')
  return (heading && visibleText(heading).trim()) || document.title
}

const excluded = 'nav, footer, form, input, textarea, select, button, [contenteditable]:not([contenteditable="false"]), iframe, script, style, template, noscript, [hidden], [inert], [aria-hidden="true"], [data-pagefind-ignore]'
const headings = 'h1,h2,h3,h4,h5,h6'

function sectionLink(heading: Element | null) {
  return {
    label: heading ? visibleText(heading).trim() || pageTitle() : pageTitle(),
    href: location.pathname + (heading?.id ? '#' + encodeURIComponent(heading.id) : ''),
  }
}

function isReadable(el: Element) {
  if (el.matches(excluded)) return false
  const css = getComputedStyle(el)
  return css.display !== 'none' && css.visibility !== 'hidden' && css.visibility !== 'collapse' && css.opacity !== '0'
}

// Walk rendered text nodes. innerText on a whole paragraph can include nested
// controls; range.toString() also includes hidden text between its endpoints.
function visibleText(node: Node, range?: Range): string {
  if (range && !range.intersectsNode(node)) return ''
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || ''
    const start = range?.startContainer === node ? range.startOffset : 0
    const end = range?.endContainer === node ? range.endOffset : text.length
    return text.slice(start, end)
  }
  if (!(node instanceof Element) || !isReadable(node)) return ''
  if (node.matches('details:not([open])')) {
    const summary = node.querySelector(':scope > summary')
    return summary ? visibleText(summary, range) : ''
  }
  if (node.tagName === 'BR') return '\n'
  const value = Array.from(node.childNodes, child => visibleText(child, range)).join('')
  return /^(P|LI|DIV|TR|TD|TH|H[1-6])$/.test(node.tagName) && value ? value + '\n' : value
}

export function readSelection(saved?: Range | null): Passage | null {
  const selection = window.getSelection()
  const root = contentRoot()
  const range = saved ?? (selection?.rangeCount ? selection.getRangeAt(0) : null)
  if (!root || !range || range.collapsed) return null
  if (!root.contains(range.commonAncestorContainer)) return null
  const start = range.startContainer
  const element = start instanceof Element ? start : start.parentElement
  if (element?.closest(excluded)) return null
  const previous = Array.from(root.querySelectorAll(headings)).filter(h =>
    h.contains(start) || Boolean(h.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING))
  const text = visibleText(root, range).trim()
  return text ? { ...sectionLink(previous.at(-1) ?? null), text } : null
}

export function readPage(): Passage[] {
  const root = contentRoot()
  if (!root) return []
  const passages: Passage[] = []
  let section = sectionLink(null)
  // Keep code blocks and tables together when choosing passages.
  function visit(el: HTMLElement) {
    if (!isReadable(el) || (!el.getClientRects().length && getComputedStyle(el).display !== 'contents')) return
    if (el.matches(headings)) {
      section = sectionLink(el)
    } else if (el.matches('p,pre,table,li,blockquote,figure,dt,dd,a,details:not([open])') || !el.children.length) {
      const text = visibleText(el).trim()
      if (text) passages.push({ ...section, text })
    } else {
      Array.from(el.children).forEach(child => { if (child instanceof HTMLElement) visit(child) })
    }
  }
  visit(root)
  return passages
}

const stopWords = new Set('the a an is are was were do does why how what this that of for in on and to 的 是 了 呢 吗 我 这 这个 那 为什么 什么 如何 怎么 请 解释 一下'.split(' '))
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', { granularity: 'word' }) : null

export function terms(text: string): string[] {
  const normalized = text.normalize('NFKC').toLowerCase().replace(/八\s*(?:张|块)?\s*(?:卡|gpus?)|8\s*(?:张|块)?\s*(?:卡|gpus?)/g, ' 8 gpu ')
  const tokens: string[] = []
  for (const match of normalized.matchAll(/[a-z0-9]+(?:[._+#-][a-z0-9]+)*|[\p{Script=Han}]+|[\p{L}\p{N}]+/gu)) {
    const word = match[0]
    if (/\p{Script=Han}/u.test(word)) {
      tokens.push(...(segmenter ? Array.from(segmenter.segment(word), s => s.segment) : Array.from(word)))
    } else tokens.push(word)
  }
  return tokens.filter(t => !stopWords.has(t))
}

// Keep some margin for non-English tokenizers; this is an estimate, not a tokenizer.
export function tokenCost(text: string) {
  let cost = 0
  for (const ch of text) cost += ch.charCodeAt(0) < 128 ? 0.45 : 1.8
  return Math.ceil(cost)
}

export function rankPassages(passages: Passage[], question: string): Passage[] {
  const query = [...new Set(terms(question))]
  const docs = passages.map(p => {
    const tokens = terms(p.text)
    const counts = new Map<string, number>()
    for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1)
    return { counts, length: tokens.length, heading: new Set(terms(p.label)) }
  })
  const avg = docs.reduce((n, d) => n + d.length, 0) / docs.length || 1
  const scores = docs.map(() => 0)
  for (const term of query) {
    const df = docs.filter(d => d.counts.has(term) || d.heading.has(term)).length
    const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5))
    docs.forEach((d, i) => {
      const tf = d.counts.get(term) ?? 0
      scores[i] += idf * (tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * d.length / avg)) + (d.heading.has(term) ? 1.5 : 0))
    })
  }
  const phrase = query.join(' ')
  return passages.map((p, i) => ({ p, score: scores[i] + (query.length > 1 && terms(p.text).join(' ').includes(phrase) ? 2 : 0) }))
    .filter(row => row.score > 0).sort((a, b) => b.score - a.score).map(row => row.p)
}

export function isFollowUp(question: string) {
  return /^(那[为怎呢么]|为什么[呢呀？?]*$|再解释|接着|继续|上[一面]|这是什么意思|why[?!. ]*$|why is that|what about that|explain (that|more)|go on\b|tell me more)/i.test(question.trim())
}

export function overview(passages: Passage[]): Passage[] {
  const seen = new Set<string>()
  const sections = passages.filter(p => {
    if (seen.has(p.href)) return false
    seen.add(p.href)
    return true
  })
  return [{ ...sectionLink(null), text: sections.map(p => p.label).join(' / ') }, ...sections]
}

type PagefindResult = { data(): Promise<{ url: string; excerpt: string; meta: { title?: string } }> }
export async function searchSite(question: string): Promise<Passage[]> {
  const path = '/pagefind/pagefind.js'
  const index: { search(query: string): Promise<{ results: PagefindResult[] }> } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ path)
  const words = terms(question)
  const matches = await index.search(words.join(' ') || question)
  let results = matches.results
  // Pagefind intersects query terms. A natural-language question can be more restrictive than the key terms.
  if (!results.length && words.length > 1) {
    const queries = [...new Set(words)].sort((a, b) => b.length - a.length).slice(0, 4)
    const hits = await Promise.all(queries.map(q => index.search(q)))
    results = hits.flatMap(hit => hit.results.slice(0, 2))
  }
  const rows = await Promise.all(results.slice(0, 6).map(r => r.data()))
  const sources = new Map<string, Passage>()
  for (const row of rows) {
    const url = new URL(row.url, location.origin)
    if (url.origin !== location.origin || !url.pathname.startsWith('/blog/')) continue
    // Pagefind excerpts contain <mark>; extract text without inserting result markup.
    const template = document.createElement('template')
    template.innerHTML = row.excerpt
    sources.set(url.href, { label: row.meta.title || url.pathname, href: url.pathname + url.hash, text: template.content.textContent || '' })
  }
  return [...sources.values()]
}
