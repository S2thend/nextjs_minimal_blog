import './global.css'
import type { Metadata } from 'next'
import Script from 'next/script'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Navbar } from './components/nav'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Footer from './components/footer'
import PageChat from './components/page-chat/launcher'
import { baseUrl } from './sitemap'
import { AVATAR, GOOGLE, title, description, locale, siteName, type } from '../blog.config'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  icons: { icon: AVATAR },
  title: {
    default: title,
    template: '%s | Borui\'s Blog',
  },
  description: description,
  openGraph: {
    title: title,
    description: description,
    url: baseUrl,
    siteName: siteName,
    locale: locale,
    type: type,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

const cx = (...classes) => classes.filter(Boolean).join(' ')

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const tagIds = [GOOGLE.analyticsMeasurementId.trim(), GOOGLE.adsTagId.trim()].filter(Boolean)
  const publisherId = GOOGLE.adSensePublisherId.trim()
  return (
    <html
      lang="en"
      className={cx(
        'bg-[#f7f7f5] dark:bg-neutral-800 text-black dark:text-white rounded-lg px-4 py-4 sm:px-6 sm:py-8',
        GeistSans.variable,
        GeistMono.variable
      )}
    >
      <body className="antialiased max-w-4xl mx-auto sm:mt-8">
        {publisherId ? (
          <script async crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId)}`} />
        ) : null}
        <main className="flex-auto min-w-0 flex flex-col sm:mt-6">
          <Navbar />
          {children}
          <Footer />
        </main>
        <PageChat />
        {tagIds.length > 0 && (
          <>
            <Script id="google-tag-init">
              {`window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                ${tagIds.map(id => `gtag('config', ${JSON.stringify(id).replace(/</g, '\\u003c')});`).join('\n')}`}
            </Script>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagIds[0])}`} />
          </>
        )}
      </body>
    </html>
  )
}
