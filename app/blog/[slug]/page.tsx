import { notFound } from 'next/navigation'
import { CustomMDX } from 'app/components/mdx'
import { formatDate, getBlogPosts, getPostByRouteSlug } from 'app/blog/utils'
import { baseUrl } from 'app/sitemap'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import {NAME,siteName} from '../../../blog.config'

export async function generateStaticParams() {
  let posts = getBlogPosts()

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

type PostPageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PostPageProps) {
  const { slug } = await params
  let post = getPostByRouteSlug(slug)
  if (!post) {
    return
  }

  let {
    title,
    publishedAt: publishedTime,
    summary: description,
    image,
  } = post.metadata
  let ogImage = image
    ? image
    : `${baseUrl}/og?title=${encodeURIComponent(title)}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime,
      url: `${baseUrl}${post.href}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}

export default async function Blog({ params }: PostPageProps) {
  const { slug } = await params
  let post = getPostByRouteSlug(slug)

  if (!post) {
    notFound()
  }

  const options = {
    // made available to the arguments of any custom MDX component
    scope: {},
    // MDX's available options, see the MDX docs for more info.
    // https://mdxjs.com/packages/mdx/#compilefile-options
    mdxOptions: {
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
      format: post.format,
    },
    // Indicates whether or not to parse the frontmatter from the MDX source
    parseFrontmatter: false,
  }

  const copyright =
  `
  © ${new Date(post.metadata.publishedAt?post.metadata.publishedAt:post.metadata.date).getFullYear().toString()} ${NAME}. All rights reserved.

  This content may be freely reproduced, displayed, modified, or distributed with proper attribution to ${NAME} and a link to the article: 
  
  ${NAME}(${post.metadata.publishedAt?post.metadata.publishedAt:post.metadata.date}). ${post.metadata.title}. ${baseUrl}${post.href}.
  `

  const texRef =
  `
    \`\`\`
    @misc{
      ${NAME}${new Date(post.metadata.publishedAt?post.metadata.publishedAt:post.metadata.date).getFullYear().toString()},
      author = {${NAME}},
      title = {${post.metadata.title}},
      year = {${new Date(post.metadata.publishedAt?post.metadata.publishedAt:post.metadata.date).getFullYear().toString()}},
      publisher = {${siteName}},
      journal = {${siteName}},
      url={${baseUrl}${post.href}}
    }
    \`\`\`
  `

  return (
    <section data-pagefind-body>
      <link href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css" rel="stylesheet"></link>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt?post.metadata.publishedAt:post.metadata.date,
            dateModified: post.metadata.publishedAt?post.metadata.publishedAt:post.metadata.date,
            description: post.metadata.summary,
            image: post.metadata.image
              ? `${baseUrl}${post.metadata.image}`
              : `/og?title=${encodeURIComponent(post.metadata.title)}`,
            url: `${baseUrl}${post.href}`,
            author: {
              '@type': 'Person',
              name: NAME,
            },
          }),
        }}
      />
      <h1 data-pagefind-meta="title" data-pagefind-weight="10" className="title font-semibold text-2xl tracking-tighter">
        {post.metadata.title}
      </h1>
      <div data-pagefind-ignore className="flex justify-between items-center mt-2 mb-8 text-sm">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {formatDate(post.metadata.publishedAt?post.metadata.publishedAt:(post.metadata.date.split(" ")[0]+"T"+post.metadata.date.split(" ")[1]))}
        </p>
      </div>
      <article className="prose">
        <div data-pagefind-ignore>
          <code>{copyright}</code>
          <CustomMDX source={texRef}/>
        </div>
        <CustomMDX source={post.content} options={options}/>
      </article>
    </section>
  )
}
