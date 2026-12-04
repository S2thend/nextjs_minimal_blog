declare global {
  interface Window {
    gtag?: (command: 'event', event: 'search', params: { search_term: string; send_to: string }) => void
  }
}

function normalizeQuery(value: string) {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
}

// Restrict analytics to short topic-like queries. Searching itself is unrestricted.
function isReportable(query: string) {
  return query.length <= 80 && /\p{L}/u.test(query)
    && /^[\p{L}\p{M}\p{N} .+#_-]+$/u.test(query)
    && !/(?:\d[ .-]*){7}|[a-z\d_-]{32,}|\b(?:gh[pousr]_|github_pat_|sk-|akia)[a-z\d_-]+/i.test(query)
}

export function observeSearch(container: HTMLElement, measurementId: string) {
  const listeners = new AbortController()
  const capture = { capture: true, signal: listeners.signal }
  const selector = '.pagefind-ui__search-input'
  let lastReported = ''

  function report(input: HTMLInputElement) {
    const query = normalizeQuery(input.value)
    if (query === lastReported || !isReportable(query) || !window.gtag) return
    window.gtag('event', 'search', { search_term: query, send_to: measurementId })
    lastReported = query
  }

  container.addEventListener('input', (event) => {
    const input = event.target
    if (input instanceof HTMLInputElement && input.matches(selector) && normalizeQuery(input.value) !== lastReported) {
      lastReported = ''
    }
  }, capture)
  container.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229 || event.repeat) return
    const input = event.target
    if (input instanceof HTMLInputElement && input.matches(selector)) report(input)
  }, capture)
  container.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('a.pagefind-ui__result-link')) return
    const input = container.querySelector<HTMLInputElement>(selector)
    if (input) report(input)
  }, capture)
  return () => listeners.abort()
}
