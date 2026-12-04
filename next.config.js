const { PHASE_DEVELOPMENT_SERVER } = require('next/constants')

/** @type {import('next').NextConfig} */
module.exports = (phase) => ({
  // In dev, export mode compares encoded request URLs to decoded static paths.
  output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export',
  images: { unoptimized: true },
})
