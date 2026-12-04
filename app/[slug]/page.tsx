import { BlogPosts } from 'app/components/posts'
import { getBlogPostGroups } from 'app/blog/utils'
import { PAGINATION_PER_PAGE } from 'blog.config'

export const dynamicParams = false

export async function generateStaticParams() {
  const pageCount = Math.ceil(getBlogPostGroups().length / PAGINATION_PER_PAGE)
  return Array.from({ length: pageCount }, (_, index) => ({
    slug: String(index + 1),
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
