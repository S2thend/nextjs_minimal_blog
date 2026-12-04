import Link from 'next/link'
export type EditionLink = { language: string, post: { slug: string, href: string, metadata: { title: string } } }

export function EditionLinks({ editions }: { editions: EditionLink[] }) {
  return editions.map(({ language, post }) => {
    const label = language === 'zh' ? '中' : language || post.metadata.title
    return (
      <Link key={post.slug} href={post.href} hrefLang={language || undefined}
        aria-label={language ? `[${label}] ${post.metadata.title}` : post.metadata.title}
        className="relative ml-2 inline-block rounded px-1 text-sm no-underline hover:bg-neutral-200 focus-visible:bg-neutral-200 dark:hover:bg-neutral-700 dark:focus-visible:bg-neutral-700">
        [<span className="underline underline-offset-2">{label}</span>]
      </Link>
    )
  })
}
