import { expect, test } from '@playwright/test'

import { dismissNetlifyDrawer, gotoExpected, reloadExpected } from './navigation'

// 案P (official-site redesign, Issue #238): the home page's
// premises changed wholesale, and this spec follows them. What
// changed and why:
// - The hero terminal (DeployTerminal) is retired — Kanata's
//   decision that the page needs no terminal as content (the
//   terminal lives on in the FAQ chat window). Every journey /
//   beam / chip / arrival test that drove the terminal is gone
//   with it; the glass-ring journey (HomeMotion) and the section
//   line-drawing (SectionMotion), the WHAT I DO curtain and the
//   About frame retired in the same recomposition.
// - The shelf's wave and the player card retired with the old
//   composition; the shelf is now the CONTENTS goods-shelf grid
//   with a detail panel, tested below on its own contract.
// - Kept on their original contracts: the theme, overflow, nav,
//   chat, metadata, Konami, achievement-announcement and theater
//   tests (the theater and its two openers survive 案P), with
//   selectors updated to the new markup where the elements moved.

test('renders the complete home experience without animation gates', async ({ page }) => {
  await gotoExpected(page, '/')

  await expect(page.getByRole('heading', { level: 1 })).toContainText('いゔる。')
  // Scoped to the KV: the PROFILE section carries a link of the
  // same name, and an unscoped role query cannot choose between
  // them (strict mode) — the KV's button is the one meant here.
  await expect(
    page.locator('.of-kv').getByRole('link', { name: 'プロフィールを見る' }),
  ).toBeVisible()
  await expect(
    page.getByAltText('mizzzのGitHubアイコンに使用しているオリジナルキャラクター'),
  ).toBeVisible()

  // The official sections stand in the mock's order; each is
  // headed by its Japanese pill (an h2). CMS-fed lists (news,
  // schedule, socials) vary with the environment, so only the
  // standing frame is asserted here.
  for (const heading of [
    '最新情報',
    'プロフィール',
    '活動・実績',
    '好きなもの棚',
    '活動記録',
    'よくある質問',
    'お問い合わせ',
    'リンク',
  ]) {
    // Level 2 only: the LINKS cards repeat some of these names
    // as h3s, and an unscoped name query cannot choose (strict
    // mode) — the section pills are the h2s meant here.
    await expect(page.getByRole('heading', { name: heading, level: 2 })).toBeAttached()
  }
  await expect(page.locator('#works').getByRole('heading', { name: 'ivRooom' })).toBeAttached()
})

test('toggles and persists the visual theme across routes', async ({ page }) => {
  await gotoExpected(page, '/')
  // The OP covers the first screen for its ~2.6s; a click aimed
  // at the toggle would land on the OP instead (and merely skip
  // it). Wait for the hand-over before touching the shell.
  await expect(page.getByTestId('op-intro')).toHaveCount(0, { timeout: 6_000 })
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-theme', /^(dark|light)$/)
  const before = await root.getAttribute('data-theme')
  expect(before === 'dark' || before === 'light').toBe(true)

  await page.getByRole('button', { name: 'テーマを切り替える' }).click()
  const expectedAfter = before === 'dark' ? 'light' : 'dark'
  await expect(root).toHaveAttribute('data-theme', expectedAfter)

  await gotoExpected(page, '/about')
  await expect(root).toHaveAttribute('data-theme', expectedAfter)

  await reloadExpected(page, '/about')
  await expect(root).toHaveAttribute('data-theme', expectedAfter)
})

test('stays overflow-free at every required responsive width', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Responsive width matrix runs in Chromium')

  await gotoExpected(page, '/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(dimensions.scrollWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(
      dimensions.clientWidth + 1,
    )
  }
})

test('desktop navigation expands for keyboard focus', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Desktop keyboard behavior only')
  await page.setViewportSize({ width: 1280, height: 900 })
  await gotoExpected(page, '/')

  const shell = page.locator('.desktop-nav-shell')
  const homeLink = page.getByRole('navigation', { name: 'Desktop navigation' }).getByRole('link', {
    name: 'HOME',
  })
  await homeLink.focus()
  await expect(homeLink).toBeFocused()
  await expect.poll(async () => (await shell.boundingBox())?.width ?? 0).toBeGreaterThan(500)
})

test('mobile drawer supports keyboard escape and closes after route navigation', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-webkit', 'Mobile drawer only')
  await gotoExpected(page, '/')

  const trigger = page.locator('button[aria-controls="mobile-navigation"]')
  const drawer = page.locator('#mobile-navigation')

  await expect(trigger).toHaveAccessibleName('メニューを開く')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')

  await trigger.click()
  await expect(trigger).toHaveAccessibleName('メニューを閉じる')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(drawer).toHaveAttribute('aria-hidden', 'false')

  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAccessibleName('メニューを開く')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()

  await trigger.click()
  await drawer.getByRole('link', { name: /WORKS/ }).click()
  await expect(trigger).toHaveAccessibleName('メニューを開く')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(page).toHaveURL(/\/works$/)
})

test('reduced motion keeps primary content immediately usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoExpected(page, '/')

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(
    page.locator('.of-kv').getByRole('link', { name: 'プロフィールを見る' }),
  ).toBeVisible()
  await expect(page.locator('.signature-intro')).toHaveCSS('visibility', 'hidden')
  // The OP never renders under reduced motion, and the page is
  // not scroll-locked by it.
  await expect(page.locator('.of-op')).toBeHidden()
  await expect(page.locator('html')).not.toHaveClass(/op-lock/)
})

test('answers FAQ questions in the home chat and falls back to the contact form', async ({
  page,
}) => {
  // Keep the test independent of whether the optional AI answer is configured in the environment.
  await page.route('**/api/chat', (route) => route.fulfill({ json: { reply: null } }))
  await gotoExpected(page, '/')

  const launcher = page.getByRole('button', { name: '質問する' })
  // Deploy previews overlay a Netlify toolbar iframe in the corner, which can sit on top of the
  // launcher for real pointer clicks; dispatch the click so the test checks the chat, not the toolbar.
  const chat = page.getByRole('dialog', { name: 'FAQ Assistant' })
  // The click can land before hydration attaches the handler, so retry until the chat is open.
  await expect(async () => {
    await launcher.dispatchEvent('click')
    await expect(chat).toBeVisible({ timeout: 1_000 })
  }).toPass()
  await expect(chat.getByText('FAQアシスタントです')).toBeVisible()

  await chat.getByRole('button', { name: 'ファイルは送れる？' }).click()
  await expect(chat.getByText('ウイルススキャン')).toBeVisible()

  // Free text that matches a FAQ entry is answered locally, without any network call.
  await chat.getByLabel('質問を入力').fill('返信はいつ頃ですか')
  await chat.getByRole('button', { name: '送信' }).click()
  await expect(chat.getByText('お約束できません')).toBeVisible()

  // Anything else falls back to the contact form (the AI answer is off in tests).
  await chat.getByLabel('質問を入力').fill('今日の天気は？')
  await chat.getByRole('button', { name: '送信' }).click()
  await expect(chat.getByText('うまくお答えできませんでした')).toBeVisible()
  await expect(chat.getByRole('link', { name: /お問い合わせフォームへ/ }).last()).toHaveAttribute(
    'href',
    '/contact',
  )

  await page.keyboard.press('Escape')
  await expect(chat).toBeHidden()
  await expect(launcher).toBeFocused()
})

test('opens the chat from the FAQ section', async ({ page }) => {
  await gotoExpected(page, '/')
  await page.getByRole('button', { name: /チャットを開く/ }).click()
  await expect(page.getByRole('dialog', { name: 'FAQ Assistant' })).toBeVisible()
})

test('mobile chat launcher stays reachable on the home page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-webkit', 'Mobile chat dock only')
  await gotoExpected(page, '/')

  // Deploy previews dock the Netlify drawer across the bottom
  // strip the launcher's click point lives in, and its iframe —
  // not the site — then receives every real click (the 30s
  // click timeout on preview-smoke). The drawer is preview-only
  // chrome, so put it away through its own toggle first; the
  // click below is still a real one, against the site's own
  // layers. (Locally and in production there is no drawer and
  // the dismissal is a no-op.)
  await dismissNetlifyDrawer(page)

  // The launcher must stay visible and operable from the first
  // screen instead of leaving the accessibility tree — the
  // round-22 retreat hid it outright, which is what broke the
  // FAQ chat test above on mobile. (This test used to be framed
  // on the hero terminal parking the launcher; the terminal is
  // retired, the reachability contract is not.)
  const launcher = page.getByRole('button', { name: '質問する' })
  await expect(launcher).toBeVisible()
  await launcher.click()
  await expect(page.getByRole('dialog', { name: 'FAQ Assistant' })).toBeVisible()
})

test('publishes share metadata and FAQ structured data', async ({ page }) => {
  await gotoExpected(page, '/')

  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://ivmz.ivrm.jp/og.png',
  )
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  )
  // Retry once through a fresh request so a transient edge-cache variant cannot hide the signal,
  // and report what was actually served when the structured data is missing.
  const readJsonLd = async () =>
    (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
      (text) => text.match(/"@type"\s*:\s*"([A-Za-z]+)"/)?.[1] ?? 'unknown',
    )
  let types = await readJsonLd()
  if (!types.includes('FAQPage')) {
    const response = await page.reload()
    const headers = response?.headers() ?? {}
    types = await readJsonLd()
    expect(
      types,
      `JSON-LD types after reload; cache-status=${headers['cache-status'] ?? 'n/a'} age=${headers.age ?? 'n/a'} request-id=${headers['x-nf-request-id'] ?? 'n/a'}`,
    ).toContain('FAQPage')
  }
  expect(types).toContain('FAQPage')
})

test('plays the click sparkle and the Konami easter egg', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Pointer effects are checked in Chromium')
  await gotoExpected(page, '/')

  // The effects attach after hydration, so retry until the first click draws sparkles.
  await expect(async () => {
    await page.mouse.click(300, 400)
    await expect(page.locator('.click-spark').first()).toBeAttached({ timeout: 1_000 })
  }).toPass()

  for (const key of [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
  ]) {
    await page.keyboard.press(key)
  }
  await expect(page.locator('[data-konami]')).toContainText('COMMAND ACCEPTED')
})

// --- 案P: OP transition -----------------------------------------------------

test('the OP plays on the first visit and hands the stage to the KV', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'OP timing is checked in Chromium')
  await gotoExpected(page, '/')
  const op = page.getByTestId('op-intro')
  await expect(op).toBeVisible()
  await expect(page.locator('html')).toHaveClass(/op-full/)
  // It finishes on its own (~2.6s): the overlay leaves the DOM,
  // the scroll lock is released and the KV entrance has run.
  await expect(op).toHaveCount(0, { timeout: 6_000 })
  await expect(page.locator('html')).not.toHaveClass(/op-lock/)
  await expect(page.locator('.of-page')).toHaveClass(/kv-go/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const seen = await page.evaluate(() => sessionStorage.getItem('ivmzOpSeen'))
  expect(seen).toBe('1')
})

test('the OP skips by button, click and Escape, and shortens on revisit', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'OP timing is checked in Chromium')
  await gotoExpected(page, '/')
  const op = page.getByTestId('op-intro')
  await expect(op).toBeVisible()
  await page.getByRole('button', { name: 'オープニングをスキップ' }).click()
  await expect(op).toHaveCount(0, { timeout: 3_000 })
  await expect(page.locator('.of-page')).toHaveClass(/kv-go/)

  // Revisit inside the same session: the short cut (~1.2s).
  await reloadExpected(page, '/')
  await expect(page.locator('html')).toHaveClass(/op-short/)
  await expect(op).toHaveCount(0, { timeout: 4_000 })

  // A fresh session plays the full OP again; a click on the OP
  // itself skips it.
  await page.evaluate(() => sessionStorage.removeItem('ivmzOpSeen'))
  await reloadExpected(page, '/')
  await expect(op).toBeVisible()
  await op.click({ position: { x: 60, y: 60 } })
  await expect(op).toHaveCount(0, { timeout: 3_000 })

  // And once more, for the Escape path.
  await page.evaluate(() => sessionStorage.removeItem('ivmzOpSeen'))
  await reloadExpected(page, '/')
  await expect(op).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(op).toHaveCount(0, { timeout: 3_000 })
  await expect(page.locator('html')).not.toHaveClass(/op-lock/)
})

// --- 案P: KV and the official composition -----------------------------------

test('the KV is the official key visual: name, band, chips and menu', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'KV layout is checked in Chromium')
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoExpected(page, '/')
  // Let the OP hand over before judging the visual.
  await expect(page.getByTestId('op-intro')).toHaveCount(0, { timeout: 6_000 })

  const kv = page.locator('.of-kv')
  await expect(kv.locator('.of-kv-band')).toHaveText('FULL STACK DEVELOPER')
  await expect(kv.getByText('コミュニティ運営中')).toBeVisible()
  await expect(kv.getByText('推し：綺良々')).toBeVisible()
  await expect(kv.locator('.of-art svg').first()).toBeAttached()
  const menu = page.getByRole('navigation', { name: '公式サイトメニュー' })
  await expect(menu.getByRole('link', { name: /NEWS/ })).toBeVisible()
  await expect(menu.getByRole('link', { name: /LINKS/ })).toBeVisible()
  // The page-content terminal is retired (Kanata's decision):
  // no deploy terminal stands anywhere on the page.
  await expect(page.locator('.deploy-terminal')).toHaveCount(0)
})

test('the official sections stand in order, closed by the colophon', async ({ page }) => {
  await gotoExpected(page, '/')
  for (const id of [
    'news',
    'profile',
    'works',
    'contents',
    'activity',
    'faq',
    'contact',
    'links',
  ]) {
    await expect(page.locator(`#${id}`)).toBeAttached()
  }
  const order = await page.evaluate(() => {
    const ids = ['news', 'profile', 'works', 'contents', 'activity', 'faq', 'contact', 'links']
    return ids.map((id) => {
      const el = document.getElementById(id)
      return el ? el.getBoundingClientRect().top + window.scrollY : Number.POSITIVE_INFINITY
    })
  })
  for (let i = 1; i < order.length; i++) {
    expect(order[i], 'sections keep the official order').toBeGreaterThan(order[i - 1])
  }
  await expect(page.locator('.of-colophon')).toBeAttached()
  await expect(page.locator('.of-colophon')).toContainText('無断転載を禁じます')
  // NEWS never collapses: it always carries at least one card
  // (CMS items, or the standing status cards when the CMS is empty).
  await expect(page.locator('#news .of-news-card').first()).toBeAttached()
  // ACTIVITY's standing board is always on the page.
  await expect(page.locator('#activity .of-ongoing')).toBeAttached()
  await expect(page.locator('#activity')).toContainText('定番の居場所')
})

test('the profile greeting types itself out, and is instant under reduced motion', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Greeting is checked in Chromium')
  await gotoExpected(page, '/')
  const bubble = page.locator('.of-greeting-bubble')
  await expect(bubble).toContainText('ボタンを押すと、挨拶がここに表示されます。')
  await page.getByRole('button', { name: '挨拶メッセージを表示' }).click()
  await expect(bubble).toContainText('よろしくお願いします！', { timeout: 8_000 })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoExpected(page, '/')
  await page.getByRole('button', { name: '挨拶メッセージを表示' }).click()
  await expect(page.locator('.of-greeting-bubble')).toContainText('よろしくお願いします！', {
    timeout: 2_000,
  })
})

test('the works banner carries ivRooom and its three pillars', async ({ page }) => {
  await gotoExpected(page, '/')
  const works = page.locator('#works')
  await expect(works.locator('.of-work-title')).toHaveText('ivRooom')
  for (const pillar of ['Discord コミュニティ', 'メンバーポータル', 'Minecraft サーバー']) {
    await expect(works.getByRole('heading', { name: pillar })).toBeAttached()
  }
  await expect(works.locator('.of-work-foot')).toContainText('運営中')
})

test('the shelf panel follows clicks, prev/next and arrow keys', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Shelf keys are checked in Chromium')
  await gotoExpected(page, '/')
  const shelf = page.locator('#contents')
  await shelf.scrollIntoViewIfNeeded()
  const panel = page.locator('.of-shelf-panel')
  await expect(panel.locator('.of-shelf-panel-title')).toHaveText('原神')
  await expect(panel.locator('.of-shelf-counter')).toHaveText('No.01 / 10')
  await expect(panel.locator('.of-shelf-panel-oshi')).toContainText('綺良々')

  await page.locator('.of-shelf-item').nth(3).click()
  await expect(panel.locator('.of-shelf-panel-title')).toHaveText('VALORANT')
  await expect(panel.locator('.of-shelf-counter')).toHaveText('No.04 / 10')

  await panel.getByRole('button', { name: /次の項目/ }).click()
  await expect(panel.locator('.of-shelf-panel-title')).toHaveText('Minecraft')
  await expect(panel.locator('.of-shelf-counter')).toHaveText('No.05 / 10')
  await panel.getByRole('button', { name: /前の項目/ }).click()
  await expect(panel.locator('.of-shelf-panel-title')).toHaveText('VALORANT')

  // Arrow keys walk the grid from the focused item.
  await page.locator('.of-shelf-item').nth(3).focus()
  await page.keyboard.press('ArrowRight')
  await expect(panel.locator('.of-shelf-panel-title')).toHaveText('Minecraft')
  await page.keyboard.press('ArrowLeft')
  await expect(panel.locator('.of-shelf-panel-title')).toHaveText('VALORANT')
  await expect(page.locator('.of-shelf-dots span')).toHaveCount(10)
})

// --- Achievement announcement (contract kept from the ring era) --------------

test('the unlock announcement follows the layout, not the old 640px line', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Checked in Chromium')
  // The fixed toast and the in-article mark trade places where
  // the Works layout itself changes — the single-column layout
  // (≤1023px) announces beside the work, wider layouts keep the
  // fixed toast. The old 640px switch is gone: 640 and 641
  // behave the same, and so do 1023 and 1024 on their own sides
  // of the real boundary.
  for (const width of [640, 641, 1023, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    await gotoExpected(page, '/')
    await page.evaluate(() => localStorage.clear())
    await gotoExpected(page, '/')
    const banner = page.locator('#works .of-work-banner').first()
    await banner.scrollIntoViewIfNeeded()
    if (width <= 1023) {
      await expect(page.locator('.rd-work-achieve')).toBeVisible({ timeout: 8_000 })
      await expect(page.locator('.achievement-toast')).toBeHidden()
    } else {
      await expect(page.locator('.achievement-toast')).toBeVisible({ timeout: 8_000 })
      await expect(page.locator('.rd-work-achieve')).toBeHidden()
    }
  }
})

test('the works unlock is announced beside the work and never covers the 詳しく見る link', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-webkit', 'Single-column announcement only')
  await gotoExpected(page, '/')

  // The OP overlay covers the whole first screen until it
  // hands over (~2.6s after hydration), and everything below
  // races it if it starts now: programmatic scrolling still
  // moves the page under the lock, the unlock still fires, and
  // the settle poll still passes — but the hit test and the tap
  // then land on the OP layer, not the page (elementFromPoint
  // returns the overlay's panel; reproduced locally with the
  // overlay still up, and the same sequence passes once it has
  // left). The contract below is about the mark and the link,
  // so wait for the hand-over first. A bare count-0 wait is not
  // enough: checked before the parser reaches the overlay, it
  // passes vacuously and the race is back (seen in a loaded
  // local run). The boot script stamps dataset.opBoot as it
  // arms the OP, immediately before the overlay element in the
  // document, so requiring the stamp first means the overlay
  // has really been parsed — and only then does its absence
  // mean the hand-over happened. The unlock's 4.4s window only
  // starts when the work is scrolled into view, which happens
  // after this wait, so the announcement is still lit for
  // every measurement.
  await page.waitForFunction(
    () =>
      document.documentElement.dataset.opBoot === '1' &&
      !document.querySelector('[data-testid="op-intro"]'),
    null,
    { timeout: 10_000 },
  )

  // Bring the featured work into view: its achievement unlock
  // fires on this arrival in a fresh session. In the
  // single-column layout the announcement is a mark beside the
  // work's own label — the fixed toast is not shown at this
  // width at all, so nothing can sit on the link — while the
  // mark itself, a role="status" live region, still announces
  // the unlock.
  const banner = page.locator('#works .of-work-banner').first()
  await banner.scrollIntoViewIfNeeded()
  const mark = page.locator('.rd-work-achieve')
  await expect(mark).toBeVisible({ timeout: 8_000 })
  await expect(mark).toContainText('ACHIEVEMENT')
  await expect(page.locator('.achievement-toast')).toBeHidden()

  // The spoken announcement is carried by the mark itself:
  // role="status" is a live region with aria-live="polite" by
  // definition, the same carrier the fixed toast uses on wide
  // layouts.
  await expect(mark).toHaveAttribute('role', 'status')

  const link = banner.getByRole('link', { name: /詳しく見る/ })
  await expect(link).toBeAttached()

  // The banner is still finishing its reveal when the toast
  // fires: [data-reveal] elements ride a translateY transition,
  // so the link is still travelling to its resting place.
  // Measuring its centre — and tapping it — mid-flight judges a
  // position the link only passes through. So wait until the
  // banner reports no running animations AND the link's rect is
  // identical across two consecutive readings — the layout has
  // actually settled. The mark stays lit for 4.4s, well past
  // this settle, and is asserted visible again right after.
  const readSettleState = () =>
    page.evaluate(() => {
      const art = document.querySelector('#works .of-work-banner')
      const linkEl = Array.from(document.querySelectorAll('#works .of-work-banner a')).find((a) =>
        (a.textContent || '').includes('詳しく見る'),
      )
      if (!art || !linkEl) return null
      const r = linkEl.getBoundingClientRect()
      const running = art.getAnimations().filter((a) => a.playState === 'running').length
      return { x: r.x, y: r.y, width: r.width, height: r.height, running }
    })
  let prevState = await readSettleState()
  await expect
    .poll(
      async () => {
        const next = await readSettleState()
        const settled =
          !!next &&
          !!prevState &&
          next.running === 0 &&
          next.x === prevState.x &&
          next.y === prevState.y &&
          next.width === prevState.width &&
          next.height === prevState.height
        prevState = next
        return settled
      },
      { timeout: 3_500, intervals: [200] },
    )
    .toBe(true)
  await expect(mark).toBeVisible()

  // While the unlock is being announced, the mark's rectangle
  // must not touch the link's rectangle at all, and the mark
  // itself must sit inside the viewport.
  const overlap = await page.evaluate(() => {
    const t = document.querySelector('.rd-work-achieve')?.getBoundingClientRect()
    const links = Array.from(document.querySelectorAll('#works .of-work-banner a'))
    const l = links
      .find((a) => (a.textContent || '').includes('詳しく見る'))
      ?.getBoundingClientRect()
    if (!t || !l) return -1
    const ix = Math.max(0, Math.min(t.right, l.right) - Math.max(t.left, l.left))
    const iy = Math.max(0, Math.min(t.bottom, l.bottom) - Math.max(t.top, l.top))
    return ix * iy
  })
  expect(overlap).toBe(0)

  // The link's centre hit-tests to the link itself, a real tap
  // reaches it, and keyboard focus can land on it — all while
  // the unlock is still being announced.
  const centre = await link.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  })
  const hit = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y)
    const link = Array.from(document.querySelectorAll('#works .of-work-banner a')).find((a) =>
      (a.textContent || '').includes('詳しく見る'),
    )
    return !!el && !!link && (el === link || link.contains(el))
  }, centre)
  expect(hit).toBe(true)
  await link.evaluate((el) => {
    ;(window as unknown as { __linkTapped: boolean }).__linkTapped = false
    el.addEventListener('click', (event) => {
      ;(window as unknown as { __linkTapped: boolean }).__linkTapped = true
      // The tap must be delivered to the link, but following it
      // would navigate away from the page (the link points at the
      // live ivRooom site) and the focus check below would run
      // against a different document. Suppress only the
      // navigation; the tap itself is a real one.
      event.preventDefault()
    })
  })
  await page.touchscreen.tap(centre.x, centre.y)
  const tapped = await page.evaluate(
    () => (window as unknown as { __linkTapped: boolean }).__linkTapped,
  )
  expect(tapped).toBe(true)
  await link.focus()
  await expect(link).toBeFocused()
})

// --- The shelf theater (contract kept from the v7 era) -----------------------

test('the period opens the shelf theater and closing hands everything back', async ({ page }) => {
  await gotoExpected(page, '/')
  const period = page.getByRole('button', { name: '好きなもの劇場を開く' })
  await expect(period).toBeVisible()
  // The heading still reads as the plain name: the button carries
  // no text of its own into it.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('いゔる。')

  await period.click()
  const dialog = page.getByRole('dialog', { name: '好きなもの劇場' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.th-item-title')).toHaveText('原神')
  await expect(page.locator('html')).toHaveClass(/th-lock/)

  // Navigate once, then close: the shelf panel must show the
  // same item the theater left on, focus must return to the
  // period, and the scroll lock must be gone.
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('.th-item-title')).toHaveText('崩壊：スターレイル')
  await dialog.getByRole('button', { name: /閉じる/ }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveClass(/th-lock/)
  await expect(period).toBeFocused()
  await expect(page.locator('.of-shelf-panel-title')).toHaveText('崩壊：スターレイル')
})

test('the theater gacha draws once per press and the paper agrees with the log', async ({
  page,
}) => {
  await gotoExpected(page, '/')
  await page.getByRole('button', { name: '好きなもの劇場を開く' }).click()
  const dialog = page.getByRole('dialog', { name: '好きなもの劇場' })
  await expect(dialog).toBeVisible()

  await dialog.getByRole('button', { name: 'ガチャを回す' }).click()
  const log = dialog.locator('.th-gacha-log')
  await expect(log).toBeVisible()
  const logText = (await log.textContent()) ?? ''
  const starsInLog = (logText.match(/★/g) ?? []).length
  expect(starsInLog).toBeGreaterThan(0)
  // One press, one paper, and the paper's stars are the log's.
  await expect(dialog.locator('.dp-paper')).toHaveCount(1)
  const paperStars = await dialog.locator('.dp-paper-stars').textContent()
  expect((paperStars?.match(/★/g) ?? []).length).toBe(starsInLog)
  const paperText = await dialog.locator('.dp-paper-text').textContent()
  expect(logText).toContain(paperText ?? '')

  // もう一度 draws again — still exactly one paper on stage.
  await dialog.getByRole('button', { name: 'もう一度' }).click()
  await expect(dialog.locator('.dp-paper')).toHaveCount(1)
  await expect(dialog.locator('.th-gacha-log')).toBeVisible()

  // 棚に戻る closes the theater.
  await dialog.getByRole('button', { name: '棚に戻る' }).click()
  await expect(dialog).toHaveCount(0)
})

test('the shelf header opens the theater on the selected item', async ({ page }) => {
  await gotoExpected(page, '/')
  await page.locator('.of-shelf-item').nth(3).click()
  await page.getByRole('button', { name: /劇場で見る/ }).click()
  const dialog = page.getByRole('dialog', { name: '好きなもの劇場' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.th-item-title')).toHaveText('VALORANT')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('the play corner draws in place', async ({ page }) => {
  await gotoExpected(page, '/')
  const play = page.locator('.rd-play')
  await play.scrollIntoViewIfNeeded()
  await play.locator('.rd-play-buttons button').first().click()
  await expect(play.locator('.rd-play-log')).toBeVisible()
  await expect(play.locator('.dp-paper')).toHaveCount(1)
  // The draw stayed here: the page never scrolled back to the
  // top, and there is no terminal anywhere for it to travel to.
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100)
  await expect(page.locator('.deploy-terminal')).toHaveCount(0)

  await play.locator('.rd-play-buttons button').nth(1).click()
  await expect(play.locator('.dp-omikuji')).toHaveCount(1)
  await play.locator('.rd-play-buttons button').nth(2).click()
  await expect(play.locator('.dp-stamp-mark')).toHaveCount(1)
  await expect(play.locator('.rd-play-log')).toContainText('綺良々')
})

test('browser back closes the theater and it reopens cleanly', async ({ page }) => {
  await gotoExpected(page, '/')
  const period = page.getByRole('button', { name: '好きなもの劇場を開く' })
  await period.click()
  await expect(page.getByRole('dialog', { name: '好きなもの劇場' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog', { name: '好きなもの劇場' })).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveClass(/th-lock/)
  await page.goForward()
  await period.click()
  await expect(page.getByRole('dialog', { name: '好きなもの劇場' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: '好きなもの劇場' })).toHaveCount(0)
})

test('reduced motion opens the theater at once, with the same stage', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoExpected(page, '/')
  await page.getByRole('button', { name: '好きなもの劇場を開く' }).click()
  const dialog = page.getByRole('dialog', { name: '好きなもの劇場' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.th-item-title')).toHaveText('原神')
  await expect(dialog.locator('.th-frame')).toBeVisible()
  await dialog.getByRole('button', { name: 'ガチャを回す' }).click()
  await expect(dialog.locator('.th-gacha-log')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})
