import { isScalar, isSeq, parseDocument } from 'yaml'
import { getBlogPostGroups } from 'app/blog/utils'
import type { EditionLink } from 'app/components/edition-links'

type TopicPost = { title: string, href: string, editions: EditionLink[] }
export type SearchTopic = { label: string, posts: TopicPost[] }

function readTags(frontmatter: string): string[] {
  const tags = parseDocument(frontmatter).get('tags')
  if (typeof tags === 'string') return [tags]
  if (!isSeq(tags)) return []
  return tags.items.flatMap(tag => isScalar(tag) && typeof tag.value === 'string' ? [tag.value] : [])
}

export function getSearchTopics(): SearchTopic[] {
  const topics = new Map<string, SearchTopic>()
  for (const { primary, translations } of getBlogPostGroups()) {
    const seen = new Set<string>()
    const post = {
      href: primary.post.href,
      title: primary.post.metadata.title,
      editions: translations.map(({ language, post: { slug, href, metadata } }) => ({
        language, post: { slug, href, metadata: { title: metadata.title } },
      })),
    }
    for (const edition of [primary, ...translations]) {
      for (const tag of readTags(edition.post.frontmatter)) {
        const label = tag.trim().normalize('NFC')
        const key = label.toLowerCase()
        if (!key || seen.has(key)) continue
        seen.add(key)
        const topic = topics.get(key)
        if (topic) topic.posts.push(post)
        else topics.set(key, { label, posts: [post] })
      }
    }
  }
  return Array.from(topics.values())
    .sort((a, b) => b.posts.length - a.posts.length || a.label.localeCompare(b.label, 'en'))
    .slice(0, 12)
}
