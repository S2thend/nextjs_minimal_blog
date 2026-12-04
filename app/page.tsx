import { HOME_CONTENT, HOME_TITLE } from 'blog.config'
import { CustomMDX } from './components/mdx'
import { BlogPosts } from './components/posts'

export default function Page() {
  return (
    <>
      <section>
        <h1 className="mb-8 text-2xl font-semibold tracking-tighter">
          {HOME_TITLE}
        </h1>
        <div className="mb-4 prose">
          <CustomMDX source={HOME_CONTENT} />
        </div>
      </section>
      <section className="mt-8">
        <h2 className="mb-8 text-2xl font-semibold tracking-tighter">Recent Posts</h2>
        <BlogPosts pageNumber={1} />
      </section>
    </>
  )
}
