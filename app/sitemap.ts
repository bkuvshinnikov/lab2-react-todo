import type { MetadataRoute } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://wad-final-project-lyart.vercel.app'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/login`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${siteUrl}/register`, changeFrequency: 'yearly', priority: 0.5 },
  ]
}
