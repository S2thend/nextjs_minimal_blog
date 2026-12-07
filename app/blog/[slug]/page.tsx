import { createHash } from 'node:crypto'
import { notFound } from 'next/navigation'
import { CustomMDX } from 'app/components/mdx'
import { CiteButton } from 'app/components/cite-button'
import { CitableArticle } from 'app/components/citable-article'
import { EditionLinks } from 'app/components/edition-links'
import { Remark42Comments } from 'app/components/remark42-comments'
import { formatDate, getBlogPosts, getPostEditions, getPostByRouteSlug } from 'app/blog/utils'
import { baseUrl } from 'app/sitemap'
import remarkMath from 'remark-math'
import remarkGfm from 'remark-gfm'
import 'katex/dist/katex.min.css'
import rehypeKatex from 'rehype-katex'
import { articleStyle } from 'app/components/article-style'
import { markdownHtmlImages } from 'app/components/article-references'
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
      publishedTime: post.publishedOn,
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
  const posts = getBlogPosts()
  const post = getPostByRouteSlug(slug, posts)

  if (!post) {
    notFound()
  }

  const options = {
    // made available to the arguments of any custom MDX component
    scope: {},
    // MDX's available options, see the MDX docs for more info.
    // https://mdxjs.com/packages/mdx/#compilefile-options
    mdxOptions: {
      remarkPlugins: [remarkGfm, remarkMath],
      remarkRehypeOptions: { handlers: { html: markdownHtmlImages } },
      rehypePlugins: [rehypeKatex, [articleStyle, {
        postUrls: new Map(posts.map(({ stem, href }) => [stem, href])),
        siteUrl: baseUrl,
      }]],
      format: post.format,
    },
    // Indicates whether or not to parse the frontmatter from the MDX source
    parseFrontmatter: false,
  }

  const { primary, others: otherEditions } = getPostEditions(post, posts)
  const published = post.publishedOn
  const year = published.slice(0, 4)
  const attribution = `${NAME} (${published}). ${post.metadata.title}.`
  const articleUrl = `${baseUrl}${post.href}`
  const commentHost = process.env.REMARK42_HOST?.trim().replace(/\/+$/, '')
  const citationKey = `${NAME}${year}-${createHash('sha256').update(post.slug).digest('hex').slice(0, 8)}`
  const fields = `@misc{${citationKey},
  author = {${NAME}},
  title = {{${post.metadata.title}}},
  year = {${year}},
  publisher = {${siteName}},`
  const copyright = `© ${year} ${NAME}. All rights reserved.

This content may be freely reproduced, displayed, modified, or distributed with proper attribution to ${NAME} and a link to the article:

${attribution} ${articleUrl}`
  const texRef = ['```', fields, `  url = {${articleUrl}}`, '}', '```'].join('\n')

  return (
    <section data-pagefind-body className="post-page" style={{
      padding: '20px 16px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
      lineHeight: 1.8, overflowWrap: 'anywhere',
    }}>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.metadata.title,
            datePublished: published,
            dateModified: post.modifiedOn,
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
      <h1 data-pagefind-meta="title" data-pagefind-weight="10" className="title" style={{ fontSize: 26, lineHeight: 1.4, fontWeight: 650, marginBottom: 10 }}>
        {post.metadata.title}
      </h1>
      <div data-pagefind-ignore className="mt-2 mb-8 text-sm">
        <div className="flex flex-wrap items-baseline">
          <p style={{ fontSize: 14, color: 'var(--post-muted, #59636a)' }}>
            {formatDate(published)}
          </p>
          {otherEditions.length > 0 && (
            <nav aria-label="Article languages">
              <EditionLinks editions={otherEditions} />
            </nav>
          )}
        </div>
        <CiteButton attribution={attribution} bibtexFields={fields} />
      </div>
      <CitableArticle attribution={attribution}>
        <CustomMDX source={post.content} options={options}/>
      </CitableArticle>
      <footer data-pagefind-ignore style={{ borderTop: '1px solid var(--post-border, #d7dde0)', marginTop: 28, paddingTop: 12, fontSize: 14 }}>
        <p style={{ whiteSpace: 'pre-line' }}>{copyright.trim()}</p>
        <CustomMDX source={texRef} options={{ mdxOptions: { rehypePlugins: [articleStyle] } }} />
      </footer>
      {commentHost && (
        <Remark42Comments
          host={commentHost}
          siteId={process.env.REMARK42_SITE_ID || 'remark'}
          url={`${baseUrl}${primary.href}`}
          title={primary.metadata.title}
        />
      )}
    </section>
  )
}
