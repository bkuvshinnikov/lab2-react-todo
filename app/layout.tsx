import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import CookieConsent from '@/components/CookieConsent'
import './globals.scss'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://wad-final-project-lyart.vercel.app'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Task Manager', template: '%s | Task Manager' },
  description: 'Organize your day. Focus on what matters.',
  applicationName: 'Task Manager',
  openGraph: {
    type: 'website',
    siteName: 'Task Manager',
    title: 'Task Manager',
    description: 'Organize your day. Focus on what matters.',
    url: siteUrl,
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Task Manager — organize your day' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Task Manager',
    description: 'Organize your day. Focus on what matters.',
    images: ['/opengraph-image'],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <CookieConsent />
      </body>
    </html>
  )
}
