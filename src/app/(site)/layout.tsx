import type { Metadata, Viewport } from 'next'
import '../globals.css'
import '../responsive-foundation.css'
import '../reduced-motion.css'
import './pages.css'
import './site-shell.css'
import './enhance.css'
import './tokens.css'
import './pop.css'
import './digital.css'
import './about.css'
import './home.css'
import './chat.css'
import './errors.css'
import './delight.css'
import { StructuredData } from '@/components/seo/StructuredData'
import { Delights } from '@/components/site/Delights'
import { PointerPet } from '@/components/site/PointerPet'
import { SiteEnhancements } from '@/components/site/SiteEnhancements'
import { SignatureIntro, SiteHeader } from '@/components/site/SiteExperience'
import { SiteFooter } from '@/components/site/SiteFooter'
import { createSiteStructuredData } from '@/lib/structured-data'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s | ${site.shortName}`,
  },
  description: site.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: site.url,
    title: site.name,
    description: site.description,
    siteName: site.shortName,
    locale: 'ja_JP',
    images: [site.ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.name,
    description: site.description,
    images: [site.ogImage.url],
  },
  authors: [{ name: site.name, url: site.url }],
  keywords: [
    'いゔる。',
    'mizzz',
    'ずーみー',
    'Full Stack',
    'Web開発',
    'Realtime AI',
    'Discord',
    'ポートフォリオ',
  ],
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#080811' },
    { media: '(prefers-color-scheme: light)', color: '#f2eff8' },
  ],
}

const themeBootScript = `(() => {
  try {
    const saved = localStorage.getItem('ivmz-theme');
    const theme = saved === 'light' || saved === 'dark'
      ? saved
      : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (_) {}
  try {
    const seen = sessionStorage.getItem('ivmz-signature-seen') === '1';
    if (seen) document.documentElement.classList.add('ivmz-signature-seen');
    else sessionStorage.setItem('ivmz-signature-seen', '1');
  } catch (_) {}
})();`

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <StructuredData data={createSiteStructuredData()} />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          本文へスキップ
        </a>
        <SignatureIntro />
        <SiteHeader />
        <SiteEnhancements />
        <Delights />
        <PointerPet />
        {children}
        <SiteFooter />
      </body>
    </html>
  )
}
