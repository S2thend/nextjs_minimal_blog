import { BlogPosts } from 'app/components/posts'
import { getBlogPosts } from 'app/blog/utils'
import { PAGINATION_PER_PAGE } from 'blog.config'

export const dynamicParams = false

export async function generateStaticParams() {
  let posts = getBlogPosts()

  let entries = PAGINATION_PER_PAGE

  let pagination = posts.length%entries==0?Math.floor(posts.length/entries):Math.floor(posts.length/entries)+1

  return Array.from({ length: pagination }, (_, index) => index + 1).map((id) => ({
    slug: id.toString(),
  }))
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return (
    <section>
      <h1 className="mb-8 text-2xl font-semibold tracking-tighter">Recent Posts</h1>
      <BlogPosts pageNumber={Number(slug)} />
    </section>
  )
}
