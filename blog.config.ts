export const BASEURL = 'https://borui'
export const title =  'borui\'s blog'
export const description= 'This is borui\'s blog'
export const siteName= 'borui\'s blog'
export const locale= 'en_US'
export const type= 'website'
export const NAME= 'borui'
export const REPOSITORY_URL = 'https://github.com/S2thend/nextjs_minimal_blog'
export const CONTACT_EMAIL = ''
export const DEPLOY_URL = `https://vercel.com/new/clone?repository-url=${encodeURIComponent(REPOSITORY_URL)}`
export type ImageWatermark = {
  text: string
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'
  fontSizeRatio?: number
  color?: string
  opacity?: number
  outlineColor?: string
  marginRatio?: number
}

// Set to { text: 'example.com' } to watermark images in the static export.
export const imageWatermark: ImageWatermark | null = null

export const PAGINATION_PER_PAGE = 8
export const CHAT_SYSTEM_PROMPT = ''

// Set only the IDs you want to use. An empty value disables that integration.
export const GOOGLE = {
  analyticsMeasurementId: '', // G-… (GA4 page views)
  adsTagId: '',               // AW-… (Google Ads campaign measurement)
  adSensePublisherId: '',     // ca-pub-… (display ads on the blog)
}

export const AVATAR = "https://avatars.githubusercontent.com/u/81468081"
export const HOME_CONTENT = 
    `I'm a Vim enthusiast and tab advocate, finding unmatched efficiency in
    Vim's keystroke commands and tabs' flexibility for personal viewing
    preferences. This extends to my support for static typing, where its
    early error detection ensures cleaner code, and my preference for dark
    mode, which eases long coding sessions by reducing eye strain.`
export const HOME_TITLE = "WHOAMI "
export const COPYRIGHT =
`
Copyright © [year] by [author]. All rights reserved.

This material may not be reproduced, displayed, modified or distributed without the express prior written permission of the copyright holder. For permission requests, contact [author] via [contact information].
`
export const COPYRIGHT_FREE = 
`
© [year] ${NAME}. All rights reserved.

This content may be freely reproduced, displayed, modified, or distributed for non-commercial purposes only, with proper attribution to ${NAME} and a link to the original [title] on [your blog URL].
`
