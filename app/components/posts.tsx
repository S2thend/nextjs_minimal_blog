import Link from 'next/link'
import { EditionLinks } from './edition-links'
import { formatDate, getBlogPostGroups } from 'app/blog/utils'
import { PAGINATION_PER_PAGE } from 'blog.config'

export function BlogPosts({ pageNumber }: { pageNumber: number }) {
  const groups = getBlogPostGroups()
  const total = groups.length
  const start = (pageNumber - 1) * PAGINATION_PER_PAGE
  const end = Math.min(start + PAGINATION_PER_PAGE, total)

  return (
    <>
      <p className="mb-4 dark:text-gray-300">Page {pageNumber}</p>
      <div className="my-8">
        {groups
          .slice(start, end)
          .map(({ primary: { post, language }, translations }) => (
            <div
              key={post.slug}
              className="relative mb-4 flex flex-col md:flex-row md:gap-x-2 motion-safe:transition-transform motion-safe:ease-in-out motion-safe:hover:scale-105"
            >
              <p>
                <Link href={post.href} hrefLang={language || undefined}
                  className="text-orange-500 dark:text-pink-300 tracking-tight font-bold no-underline after:absolute after:inset-0">
                  {post.metadata.title}
                </Link>
                <EditionLinks editions={translations} />
              </p>
              <p className="text-neutral-600 dark:text-neutral-400 tabular-nums">
                {formatDate(post.publishedOn)}
              </p>
            </div>
          ))}
      </div>
      <nav
        aria-label="Post pagination"
        className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 border-t border-neutral-300 pt-2 text-sm dark:border-neutral-700"
      >
        {pageNumber > 1 && (
          <Link href={`/${pageNumber - 1}`} rel="prev" className="pagination-link col-start-1 row-start-1 justify-self-start">
            <span aria-hidden="true">←</span> Newer
          </Link>
        )}
        <span className="col-start-2 row-start-1 text-center tabular-nums text-neutral-600 dark:text-neutral-400">
          {total ? `${start + 1}–${end} of ${total} posts` : '0 posts'}
        </span>
        {end < total && (
          <Link href={`/${pageNumber + 1}`} rel="next" className="pagination-link col-start-3 row-start-1 justify-self-end">
            Older <span aria-hidden="true">→</span>
          </Link>
        )}
      </nav>
    </>
  )
}
