import Link from 'next/link'
import { formatDate, getBlogPosts } from 'app/blog/utils'
import { PAGINATION_PER_PAGE } from 'blog.config'

export function BlogPosts({ pageNumber }: { pageNumber: number }) {
  const allBlogs = getBlogPosts()
  const total = allBlogs.length
  const start = (pageNumber - 1) * PAGINATION_PER_PAGE
  const end = Math.min(start + PAGINATION_PER_PAGE, total)

  return (
    <>
      <p className="mb-4 dark:text-gray-300">Page {pageNumber}</p>
      <div className="my-8">
        {allBlogs
          .sort((a, b) => {
            if (
              new Date(a.metadata.publishedAt?a.metadata.publishedAt:a.metadata.date.split(" ")[0]) > new Date(b.metadata.publishedAt?b.metadata.publishedAt:b.metadata.date.split(" ")[0])
            ) {
              return -1
            }
            return 1
          })
          .slice(start, end)
          .map((post) => (
            <Link
              key={post.slug}
              className="flex flex-col space-y-1 mb-4 hover:scale-105 transition ease-in-out"
              href={post.href}
            >
              <div className="w-full flex flex-col md:flex-row space-x-0 md:space-x-2">
                <p className="text-orange-500 dark:text-pink-300 tracking-tight font-bold">
                  {post.metadata.title}
                </p>
                <p className="text-neutral-600 dark:text-neutral-400 w-90 tabular-nums">
                  {formatDate(post.metadata.publishedAt?post.metadata.publishedAt:post.metadata.date.split(" ")[0], false)}
                </p>
              </div>
            </Link>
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
