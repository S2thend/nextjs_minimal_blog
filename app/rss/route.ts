import { baseUrl } from 'app/sitemap'
import { getBlogPosts } from 'app/blog/utils'
import {title,description} from '../../blog.config'

export const dynamic = 'force-static'

function escapeXmlText(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export async function GET() {
  const allBlogs = getBlogPosts()

  const itemsXml = allBlogs
    .map(
      (post) =>
        `<item>
          <title>${escapeXmlText(post.metadata.title)}</title>
          <link>${escapeXmlText(baseUrl)}${escapeXmlText(post.href)}</link>
          <description>${escapeXmlText(post.metadata.summary || '')}</description>
          <pubDate>${new Date(post.publishedOn).toUTCString()}</pubDate>
        </item>`
    )
    .join('\n')

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
        <title>${escapeXmlText(title)}</title>
        <link>${escapeXmlText(baseUrl)}</link>
        <description>${escapeXmlText(description)} RSS feed</description>
        ${itemsXml}
    </channel>
  </rss>`

  return new Response(rssFeed, {
    headers: {
      'Content-Type': 'text/xml',
    },
  })
}
