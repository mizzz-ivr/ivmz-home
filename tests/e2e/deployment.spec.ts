import { expect, test } from '@playwright/test'

import { gotoExpected } from './navigation'
import { getWithTransientRetry } from './request'

test.describe.configure({ retries: 0 })

test('serves primary content, metadata, structured data, robots and sitemap', async ({
  page,
  request,
}) => {
  await gotoExpected(page, '/')

  await expect(page).toHaveTitle(/いゔる。/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('いゔる。')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://ivmz.ivrm.jp',
  )

  const structuredData = await page.locator('script[type="application/ld+json"]').allTextContents()
  const schemas = structuredData.map((value) => JSON.parse(value)) as Array<{
    '@graph'?: Array<{ '@type'?: string; url?: string; sameAs?: string[] }>
  }>
  const siteGraph = schemas.flatMap((schema) => schema['@graph'] ?? [])
  expect(siteGraph).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ '@type': 'WebSite', url: 'https://ivmz.ivrm.jp' }),
      expect.objectContaining({
        '@type': 'Person',
        url: 'https://ivmz.ivrm.jp',
        sameAs: expect.arrayContaining([
          'https://github.com/mizzz-ivr',
          'https://x.com/ivuruGG',
          'https://www.youtube.com/@ivuru-mz',
        ]),
      }),
    ]),
  )

  const character = page.getByAltText('mizzzのGitHubアイコンに使用しているオリジナルキャラクター')
  await expect(character).toBeVisible()
  await expect
    .poll(async () => character.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0)

  const robots = await getWithTransientRetry(request, '/robots.txt')
  expect(robots.status(), '/robots.txt').toBe(200)
  const robotsText = await robots.text()
  expect(robotsText).toContain('User-Agent: *')
  expect(robotsText).toContain('Disallow: /admin/')
  expect(robotsText).toContain('Disallow: /api/')
  expect(robotsText).toContain('https://ivmz.ivrm.jp/sitemap.xml')

  const sitemap = await getWithTransientRetry(request, '/sitemap.xml')
  expect(sitemap.status(), '/sitemap.xml').toBe(200)
  expect(await sitemap.text()).toContain('<loc>https://ivmz.ivrm.jp/</loc>')
})

test('keeps content readable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoExpected(page, '/')

  // 案P: the OP intro is suppressed under reduced motion, so the KV
  // stands finished on arrival; its rise-in elements (which wait
  // transformed only while the OP is armed) must be untransformed.
  const kvName = page.locator('.of-kv-name')
  await expect(kvName).toBeVisible()
  await expect(kvName).toContainText('いゔる')
  await expect(kvName).toHaveCSS('transform', 'none')

  // Every rise element must stand finished: no entrance animation
  // running and fully opaque. (Some rises carry a static decorative
  // tilt by design — e.g. .of-kv-band's rotate(-1.2deg) — so this
  // asserts the motion state, not a flat transform.)
  const kvRises = page.locator('.of-kv .of-rise')
  const riseCount = await kvRises.count()
  expect(riseCount).toBeGreaterThan(0)
  for (let index = 0; index < riseCount; index += 1) {
    await expect(kvRises.nth(index)).toHaveCSS('animation-name', 'none')
    await expect(kvRises.nth(index)).toHaveCSS('opacity', '1')
  }

  // The LATEST ticker loops through a transform animation; reduced
  // motion must stop it (animation: none in official.css). The ticker
  // renders even when the CMS has no items (standing lines take over),
  // so at least one copy is always present.
  const tickerCopies = page.locator('.of-ticker-copy')
  const tickerCount = await tickerCopies.count()
  expect(tickerCount).toBeGreaterThan(0)
  for (let index = 0; index < tickerCount; index += 1) {
    await expect(tickerCopies.nth(index)).toHaveCSS('animation-name', 'none')
    await expect(tickerCopies.nth(index)).toHaveCSS('transform', 'none')
  }
})
