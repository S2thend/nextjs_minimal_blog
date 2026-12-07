import { CONTACT_EMAIL, HOME_CONTENT, HOME_TITLE } from 'blog.config'
import { CustomMDX } from './components/mdx'
import { BlogPosts } from './components/posts'

export default function Page() {
  const contactEmail = (process.env.CONTACT_EMAIL ?? CONTACT_EMAIL).trim()

  return (
    <>
      <section>
        <h1 className="mb-8 text-2xl font-semibold tracking-tighter">
          {HOME_TITLE}
        </h1>
        <div className="mb-4 prose">
          <CustomMDX source={HOME_CONTENT} />
        </div>
        {contactEmail && (
          <a
            href={`mailto:${contactEmail}`}
            className="inline-flex items-center rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-600 dark:hover:bg-neutral-800"
          >
            Contact
          </a>
        )}
      </section>
      <section className="mt-8">
        <h2 className="mb-8 text-2xl font-semibold tracking-tighter">Recent Posts</h2>
        <BlogPosts pageNumber={1} />
      </section>
    </>
  )
}
