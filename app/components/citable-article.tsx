'use client'

import { useEffect, useRef, type ReactNode } from 'react'

type ArticleProps = {
  children: ReactNode
  attribution: string
}

export function CitableArticle({ children, attribution }: ArticleProps) {
  const articleRef = useRef<HTMLElement>(null)

  useEffect(() => {
    function copyWithCitation(event: ClipboardEvent) {
      const article = articleRef.current
      const selection = window.getSelection()
      if (!article || !event.clipboardData || event.defaultPrevented ||
          !selection || selection.isCollapsed || selection.rangeCount !== 1) return
      if (event.target instanceof HTMLElement &&
          (event.target.isContentEditable || event.target.closest('input, textarea'))) return

      const range = selection.getRangeAt(0)
      if (!article.contains(range.commonAncestorContainer)) return
      const text = selection.toString()
      if (!text.trim()) return

      // cloneContents omits shared ancestors, including the styled paragraph or table.
      let fragment: Node = range.cloneContents()
      const common = range.commonAncestorContainer
      let ancestor = common instanceof Element ? common : common.parentElement
      while (ancestor && ancestor !== article) {
        const wrapper = ancestor.cloneNode(false)
        wrapper.appendChild(fragment)
        fragment = wrapper
        ancestor = ancestor.parentElement
      }
      const container = document.createElement('div')
      container.appendChild(fragment)
      // WeChat receives literal light colors even when the reader uses dark mode.
      for (const element of container.querySelectorAll('[style*="--post-"]')) {
        const style = element.getAttribute('style')!
        element.setAttribute('style', style.replace(/var\(--post-[\w-]+,\s*(#[\da-f]+)\)/gi, '$1'))
      }
      for (const link of container.querySelectorAll<HTMLAnchorElement>('a[href]')) {
        link.setAttribute('href', link.href)
      }
      for (const image of container.querySelectorAll<HTMLImageElement>('img[src]')) {
        image.setAttribute('src', image.src)
      }

      const url = new URL(window.location.pathname, window.location.origin).href
      const citation = document.createElement('p')
      const source = document.createElement('a')
      source.href = url
      source.textContent = url
      citation.append(attribution + ' ', source)
      container.appendChild(citation)

      event.clipboardData.setData('text/plain', `${text}\n\n${attribution} ${url}`)
      event.clipboardData.setData('text/html', container.innerHTML)
      event.preventDefault()
    }

    document.addEventListener('copy', copyWithCitation)
    return () => document.removeEventListener('copy', copyWithCitation)
  }, [attribution])

  return <article ref={articleRef} className="prose">{children}</article>
}
