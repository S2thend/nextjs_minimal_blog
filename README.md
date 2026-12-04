# Portfolio Blog Starter

This is a porfolio site template complete with a blog. Includes:

- MDX and Markdown support
- Optimized for SEO (sitemap, robots, JSON-LD schema)
- RSS Feed
- Dynamic OG images
- Syntax highlighting
- Tailwind v4
- Vercel Speed Insights / Web Analytics
- Geist font

## Demo

https://portfolio-blog-starter.vercel.app

## How to Use

You can choose from one of the following two methods to use this repository:

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FS2thend%2Fnextjs_minimal_blog)

### Clone and Deploy

Clone the repository and install its dependencies:

```bash
git clone https://github.com/S2thend/nextjs_minimal_blog.git
cd nextjs_minimal_blog
npm ci
```

Then, run Next.js in development mode:

```bash
npm run dev
```

To deploy a fork, import your repository into [Vercel](https://vercel.com/new).

## Google Analytics and ads

Edit the `GOOGLE` object in `blog.config.ts`. Each integration is optional.

| Config field | ID to enter | Purpose |
| --- | --- | --- |
| `analyticsMeasurementId` | GA4 measurement ID starting with `G-` | Count page views. In the GA4 web stream, enable enhanced measurement for page changes based on browser history so navigation between posts is counted. |
| `adsTagId` | Google Ads tag ID starting with `AW-` | Install the sitewide campaign measurement tag. Specific conversion actions have their own setup in Google Ads. |
| `adSensePublisherId` | AdSense publisher ID starting with `ca-pub-` | Display ads. Add the site to AdSense and turn on Auto ads in your account. |

Clear a field to turn that integration off. Rebuild and redeploy the static site after editing these settings.

## Image watermarks

Set `imageWatermark` in `blog.config.ts` to `{ text: 'example.com' }` and run
`npm run build`. The default is `null`. During export, images in
`public/assets/` receive a watermark in their published copies. Embedded
Base64 PNG, JPEG, WebP, GIF and SVG article images are exported to
`out/watermarked-images/`. External images keep their original URLs.

Optional settings include `position` (four corners or `center`, default
`bottom-right`), `fontSizeRatio` (0.025 of image width), `marginRatio` (0.02),
`color` (`#ffffff`), `outlineColor` (`#000000`) and `opacity` (0.55).
Use three- or six-digit hex colors. SVGs retain vector text and GIFs retain
animation. Local development serves the source images.

## Post search

Run `npm run build` to export the site and build the bilingual full-text index.
Deploy the entire `out/` folder, including `pagefind/`, on a static host that
serves extensionless page URLs. The same generated index is available at
`/search` during `npm run dev`; rebuild after editing posts to refresh it.

Add a YAML list such as `tags: [React, Docker]` to post frontmatter to include
the post in tag browsing. The search page initially shows the 12 most common
tags. Use **Filter tags** to find a tag by name or expand the full list. Each
post counts once per tag across all language editions, ignoring letter case.

## Page chat

Open the orange Clawd button to ask about the current page, quote selected
text, or search all posts using the local Pagefind index. Sending a message
shares the question and included context with anonymous AI Horde text workers.
The source menu also offers question-only chat and a multi-request article
summary. Conversations stay in tab memory, grouped by page. Closing the panel
cancels an active request.

Set `CHAT_SYSTEM_PROMPT` in `blog.config.ts` to prepend custom instructions
to chat and summary requests. It defaults to an empty string.

The Clawd icon comes from [LobeHub Icons](https://github.com/lobehub/lobe-icons)
and the chat uses [AI Horde](https://github.com/Haidra-Org/AI-Horde).
