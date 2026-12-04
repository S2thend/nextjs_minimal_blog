import Link from 'next/link'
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
              className="relative mb-4 flex flex-col md:flex-row md:gap-x-2"
            >
              <p>
                <Link href={post.href} hrefLang={language || undefined}
                  className="group text-orange-500 dark:text-pink-300 tracking-tight font-bold no-underline after:absolute after:inset-0">
                  <span className="pointer-events-none inline-block origin-right motion-safe:transition-transform motion-safe:ease-in-out motion-safe:group-hover:scale-105">
                    {post.metadata.title}
                  </span>
                </Link>
                {translations.map(version => {
                  const label = version.language === 'zh' ? '中' : version.language
                  return (
                    <Link key={version.post.slug} href={version.post.href} hrefLang={version.language}
                      aria-label={`[${label}] ${version.post.metadata.title}`}
                      className="relative ml-2 inline-block rounded px-1 text-sm no-underline motion-safe:transition-transform motion-safe:ease-in-out motion-safe:hover:scale-105 hover:bg-neutral-200 focus-visible:bg-neutral-200 dark:hover:bg-neutral-700 dark:focus-visible:bg-neutral-700">
                      [<span className="underline underline-offset-2">{label}</span>]
                    </Link>
                  )
                })}
              </p>
              <p className="text-neutral-600 dark:text-neutral-400 tabular-nums">
                {formatDate(post.publishedOn)}
              </p>
            </div>
          ))}
      </div>
      <div className="flex flex-col items-center">
        <span className="text-sm text-gray-700 dark:text-gray-400">
          Showing <strong>{total ? start + 1 : 0}</strong> to <strong>{end}</strong> of <strong>{total}</strong> Entries
        </span>
        <div className="inline-flex mt-2 xs:mt-0">
          {pageNumber > 1 && (
            <Link
              href={`/${pageNumber - 1}`}
              className="cursor-pointer flex items-center justify-center px-4 h-10 text-base font-medium text-white bg-gray-800 rounded-s hover:bg-gray-900 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
            >
              <svg className="w-3.5 h-3.5 me-2 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5H1m0 0 4 4M1 5l4-4"/>
              </svg>
              {`Previous(${pageNumber - 1})`}
            </Link>
          )}
          {end < total && (
            <Link
              href={`/${pageNumber + 1}`}
              className="cursor-pointer flex items-center justify-center px-4 h-10 text-base font-medium text-white bg-gray-800 border-0 border-s border-gray-700 rounded-e hover:bg-gray-900 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
            >
              {`Next(${pageNumber + 1})`}
              <svg className="w-3.5 h-3.5 ms-2 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 5h12m0 0L9 1m4 4L9 9"/>
              </svg>
            </Link>
          )}
        </div>
      </div>
    </>
  )
}
