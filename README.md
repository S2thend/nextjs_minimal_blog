# Multilingual Markdown Blog Starter

Publish technical articles in Markdown or MDX. Keep the original and its translations together, typeset equations with KaTeX, and draw diagrams in Mermaid. One build produces a static site and a full-text search index that readers can use in English or Chinese.

[![Next.js 16](https://img.shields.io/badge/Next.js-16-171717?logo=nextdotjs&logoColor=white)](./package.json)
[![Content formats](https://img.shields.io/badge/content-Markdown%20%2B%20MDX-334155)](#write-your-first-post)
[![Search with Pagefind](https://img.shields.io/badge/search-Pagefind-176B61)](#search-and-discovery)
[![Static HTML export](https://img.shields.io/badge/output-static%20HTML-36578B)](#deploy)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FS2thend%2Fnextjs_minimal_blog)

[Read a live blog built with this starter](https://caiborui.com) · [Try its search](https://caiborui.com/search) · [Quick start](#quick-start) · [Configuration](#configuration)

[![A hospital systems article with a Mermaid flowchart and the “Ask this page” assistant open beside it](docs/images/article-assistant.jpg)](https://caiborui.com/blog/2025-06-09-zh-kettle-spark-hadoop-power-bi-entrans)

## The reading experience

- **Switch languages from the title.** Each article has one listing, with links to alternate editions beside its title. The same links appear below the heading on the article page. Original editions take precedence over translations.
- **Publish code, equations and diagrams together.** Fenced code gets syntax highlighting, KaTeX handles inline and display math, and Mermaid diagrams scale to the article width and follow the reader’s light or dark theme. Markdown tables render as tables.
- **Copy a passage into WeChat Official Accounts (微信公众号).** Inline article styles carry formatting into the editor. Copying even a short excerpt includes the author and source link. The **Cite this post** button also gives readers plain-text and BibTeX citations.
- **Ask a question about a passage.** The floating assistant works without a personal API key. Readers can select text and open it, ask about the page, request an article summary, or search across posts for context. Sending a request shares the question and included context with AI Horde workers. Conversations stay in tab memory, grouped by page, and readers can clear them.
- **Read in light or dark mode.** The layout follows the system theme, from diagrams to code blocks. Geist typography and Tailwind styles carry through the archive and article pages.
- **Find and share older writing.** Recent posts appear below the homepage introduction and continue into a paginated archive. Readers can subscribe through RSS. The export includes a sitemap, robots.txt, article JSON-LD and Open Graph metadata.

### Copy an article citation

[![The “Cite this post” panel with Plain text selected, a formatted citation, and the “Copy citation” button](docs/images/article-citation.jpg)](https://caiborui.com/blog/2026-12-05-en-cat-meme-outpainting-and-physical-intuition)

### Equations in a published article

[![A tensor parallelism article with inline matrix dimensions and a display equation for a linear layer](docs/images/article-math.jpg)](https://caiborui.com/blog/2025-07-10-zh-tensor-parallelism-dimensions-entrans)

### Search and discovery

Pagefind indexes article text during the production build. Queries run in the browser against files served with the site. Readers can also browse by frontmatter tags. The search page shows the 12 most common tags first and lets readers filter the full list. A tag counts once per article across its language editions.

[![The live blog showing full-text results for “tensor”, with matching passages from two articles](docs/images/blog-search.jpg)](https://caiborui.com/search)

## Quick start

Use Node.js 24 and npm. The public template includes three sample posts.

```sh
git clone https://github.com/S2thend/nextjs_minimal_blog.git
cd nextjs_minimal_blog
npm ci
npm run build
npm run dev
```

Open [localhost:3000](http://localhost:3000). The initial build makes the search index available at `/search` in development. Rebuild to refresh search results after changing posts.

## Write your first post

Save a `.md` or `.mdx` file under `app/blog/posts/`. For example, `2026-01-15-en-attention.md` could start like this:

```markdown
---
title: "A visual guide to attention"
publishedAt: "2026-01-15"
summary: "Follow a query through a small attention layer."
tags: [Transformers, PyTorch]
lang: en
---

An attention score compares a query $q$ with a key $k$.
```

A leading date in the filename sets the publication date. For undated filenames the starter reads `publishedAt` or `date`. Unicode filenames work, including Chinese characters. Same-site links to matching `.md` and `.mdx` files resolve to published article URLs. Put assets in `public/assets/` and reference them as `/assets/…`. Markdown image syntax and HTML `<img>` tags are supported.

By default, Git includes the three sample posts and ignores new posts and `public/`. To publish a new article from Git, explicitly add the files you intend to share, including any referenced assets, or adjust the ignore rules in your fork.

### Link language editions

Keep the date and article name the same. A two- or three-letter language code identifies an edition. An ending such as `-zhtrans` marks a translation you supply.

| Files | What the archive shows |
| --- | --- |
| `2026-01-15-en-attention.md` and `2026-01-15-zh-attention.md` | The English original with a **[中]** link to the Chinese original. |
| `2026-01-15-zh-attention.md` and `2026-01-15-zh-attention-entrans.md` | The Chinese original with an **[en]** link to its English translation. |

## Configuration

Edit [blog.config.ts](./blog.config.ts) before publishing. Set `BASEURL` to the public origin of your fork so feed, sitemap and article URLs point to your domain.

| Setting | What it controls |
| --- | --- |
| `title`, `description`, `siteName`, `locale`, `NAME` | Site metadata and author attribution. |
| `HOME_TITLE`, `HOME_CONTENT`, `AVATAR` | Homepage introduction and the image shared by the navigation and browser tab. |
| `REPOSITORY_URL`, `PAGINATION_PER_PAGE` | Source and deployment links, and the number of posts on a page. |
| `CHAT_SYSTEM_PROMPT` | Optional instructions for chat and summaries. Defaults to an empty string. |
| `imageWatermark` | Optional build-time watermark. Defaults to `null`. |
| `GOOGLE` | Optional GA4, Google Ads and AdSense settings. All three IDs start empty. |

**Watermarks.** Set `imageWatermark` to `{ text: 'example.com' }` to mark exported images while keeping source artwork intact. Configure `position`, `fontSizeRatio`, `marginRatio`, `color`, `outlineColor` and `opacity` to suit the artwork. Local asset images and supported embedded Base64 images are processed at export time. SVGs stay vector and animated GIFs keep their frames.

**Analytics and ads.** Set `analyticsMeasurementId` to a `G-…` ID to enable GA4. For client-side navigation, enable history-based page changes in the GA4 web stream. Confirmed full-text searches emit a `search` event with `search_term` when a reader presses Enter or opens a result. Use `adsTagId` for a Google Ads `AW-…` tag and `adSensePublisherId` for an AdSense `ca-pub-…` ID. Configure conversion actions in Google Ads and Auto ads in AdSense. Leaving an ID empty keeps that Google integration off. The layout also includes Vercel Web Analytics and Speed Insights.

**Contact button.** Set `CONTACT_EMAIL` in `blog.config.ts` and rebuild to display a **Contact** link below the homepage introduction. Clicking it opens the visitor's email app. A `CONTACT_EMAIL` value in the build environment or root `.env` file overrides the configured address. An empty value hides the link.

### Article comments with Remark42

Deploy a Remark42 1.18 instance with a persistent volume and enable a sign-in method. In the blog's build environment or root `.env` file, set the instance URL and the matching backend `SITE` value, then rebuild the blog. Leaving `REMARK42_HOST` empty disables comments. All language editions in an article group share the public URL of its primary edition as their thread ID. Adding a translation such as `-entrans` to an existing original keeps its comments together. If you change the primary edition's URL, migrate the thread using the [Remark42 URL migration guide](https://remark42.com/docs/backup/url-migration/). [Remark42 installation guide](https://remark42.com/docs/getting-started/installation/)

```dotenv
REMARK42_HOST=https://comments.example.com
REMARK42_SITE_ID=remark
```

For a single Docker host with Nginx, use [the Compose file](deploy/remark42/compose.yaml) and include [the location file](deploy/remark42/nginx-location.conf) inside the blog's HTTPS server block. This configuration exposes Remark42 at `/remark42/`. Point `REMARK42_HOST` at that public URL, such as `https://blog.example.com/remark42`. Readers must sign in to post. The proxy allows viewing existing pictures and denies uploads.

Keep the public URL and site ID in the blog's root `.env.production`. On the server, create a private `/etc/remark42/secrets.env` containing a persistent, randomly generated `SECRET` and the credentials for your chosen login provider. For GitHub, set `AUTH_GITHUB_CID` and `AUTH_GITHUB_CSEC` and register `${REMARK42_HOST}/auth/github/callback` as the callback URL. Create the writable data directory `/srv/remark42/var`. From the repository root, apply the deployment and verify the login providers before publishing the blog build. [Remark42 authentication settings](https://remark42.com/docs/configuration/authorization/)

```sh
docker compose --env-file .env.production -f deploy/remark42/compose.yaml up -d
curl -fsS 'http://127.0.0.1:8080/api/v1/config?site=remark'
```

With this Compose file, the host-side paths described below start at `/srv/remark42/var` and the export is written to `/srv/remark42/var/backup/`.

With the official Docker volume mapping, Remark42 stores one binary BoltDB file per site in `./var` on the server running Compose (`/srv/var` inside the container). It writes daily compressed backups to `./var/backup/`. For a manual export, enable `ADMIN_PASSWD` on the Remark42 server and run these commands from its Compose directory, replacing `remark` with your site ID. The output is newline-delimited JSON. For a full migration, also copy the avatar and uploaded image directories, which default to `./var/avatars/` and `./var/pictures/`. [Remark42 backup guide](https://remark42.com/docs/backup/backup/)

```sh
docker exec remark42 remark42 backup -s remark -f comments-export.gz
gzip -dc ./var/backup/comments-export.gz > comments-export.jsonl
```

## Deploy

Use the **Deploy with Vercel** button above or import your fork with the Next.js preset. Set the build command to `npm run build` so the export and Pagefind indexing both run.

For another static host, publish the entire `out/` directory, including `_next/` and `pagefind/`. Configure the host to serve extensionless URLs such as `/blog/vim` from their corresponding HTML files. Rebuild after editing content or settings.

The page assistant uses [AI Horde](https://github.com/Haidra-Org/AI-Horde). Its Clawd icon is from [LobeHub Icons](https://github.com/lobehub/lobe-icons).
