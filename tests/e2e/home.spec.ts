import { expect, test } from '@playwright/test'

import { gotoExpected, reloadExpected } from './navigation'

test('renders the complete home experience without animation gates', async ({ page }) => {
  await gotoExpected(page, '/')

  await expect(page.getByRole('heading', { level: 1 })).toContainText('いゔる。')
  await expect(page.getByRole('link', { name: 'Selected Works' })).toBeVisible()
  await expect(
    page.getByAltText('mizzzのGitHubアイコンに使用しているオリジナルキャラクター'),
  ).toBeVisible()

  // Writing / News / Schedule appear under "Latest" only when the CMS has content, so they are
  // not asserted here.
  for (const heading of [
    'コマンドで、自己紹介。',
    '公開しながら、つくる。',
    '作るだけじゃなく、回し続ける。',
    '好きなもの棚',
    'よくある質問。',
    '画面の向こう側まで、つくる。',
    'ご相談は、気軽に。',
  ]) {
    await expect(page.getByRole('heading', { name: new RegExp(heading) })).toBeAttached()
  }
})

test('toggles and persists the visual theme across routes', async ({ page }) => {
  await gotoExpected(page, '/')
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
  await expect(page.getByRole('link', { name: 'Selected Works' })).toBeVisible()
  await expect(page.locator('.signature-intro')).toHaveCSS('visibility', 'hidden')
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

test('mobile chat launcher stays reachable while the terminal is on screen', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-webkit', 'Mobile chat dock only')
  await gotoExpected(page, '/')

  // The hero terminal sits in the first screen, so the chat dock is
  // active: the launcher must stay visible and operable (it parks
  // under the header) instead of leaving the accessibility tree —
  // the round-22 retreat hid it outright, which is what broke the
  // FAQ chat test above on mobile.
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

test('poster hero pairs the name with a white terminal', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Poster layout is checked in Chromium')
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoExpected(page, '/')

  // The terminal is a white window in the hero's right column.
  const terminal = page.locator('.deploy-terminal')
  await expect(terminal).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  const nameBox = await page.getByRole('heading', { level: 1 }).boundingBox()
  const terminalBox = await terminal.boundingBox()
  expect(nameBox).not.toBeNull()
  expect(terminalBox).not.toBeNull()
  expect(terminalBox!.x).toBeGreaterThan(nameBox!.x + nameBox!.width * 0.5)
})

test('works journey: beam in the terminal, underline under ivRooom on arrival', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Journey is checked in Chromium')
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoExpected(page, '/')

  const input = page.getByLabel('コマンドを入力')
  await input.click()
  await input.fill('works')
  await input.press('Enter')

  // The command answers in the log…
  await expect(page.locator('.deploy-terminal [role="log"]')).toContainText('ivRooom')

  // …the page travels to Works, and the featured work is marked as
  // arrived at (the journey) or revealed (the shared observer).
  const article = page.locator('#works .rd-work').first()
  await expect
    .poll(async () => {
      const box = await article.boundingBox()
      return box !== null && box.y < 900 && box.y + box.height > 0
    })
    .toBe(true)
  await expect
    .poll(async () =>
      article.evaluate((el) =>
        el.classList.contains('is-arrived') || el.classList.contains('is-revealed')
          ? 'marked'
          : 'waiting',
      ),
    )
    .toBe('marked')

  // …and the blue underline under the title has grown to full width.
  await expect
    .poll(async () =>
      article.locator('.rd-work-title').evaluate((el) => getComputedStyle(el, '::after').transform),
    )
    .not.toBe('matrix(0, 0, 0, 1, 0, 0)')
})

test('the glass ring stands in the hero and opens as the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const ring = page.locator('.rd-ring')
  await expect(ring).toBeAttached()
  // Seven glass plates make the ring; the page's main is pure white.
  await expect(page.locator('.rd-plate')).toHaveCount(7)
  await expect(page.locator('.rd-plate-edge')).toHaveCount(7)
  const mainBackground = await page.evaluate(() => {
    const main = document.querySelector('.rd-page')
    return main ? getComputedStyle(main).backgroundColor : ''
  })
  expect(mainBackground).toBe('rgb(255, 255, 255)')
  const readProgress = () =>
    page.evaluate(() => {
      const pageEl = document.querySelector('.rd-page')
      const value = pageEl ? getComputedStyle(pageEl).getPropertyValue('--j-p') : ''
      return Number.parseFloat(value)
    })
  await expect.poll(readProgress, { timeout: 5_000 }).toBeLessThan(0.05)
  // Scrolling halfway to Works moves the journey visibly forward.
  await page.evaluate(() => {
    const visual = document.querySelector('.rd-work-visual')
    if (visual) {
      const rect = visual.getBoundingClientRect()
      const y = rect.top + window.scrollY + rect.height / 2 - window.innerHeight * 0.52
      window.scrollTo(0, Math.max(0, y * 0.5))
    }
  })
  await expect.poll(readProgress, { timeout: 5_000 }).toBeGreaterThan(0.3)
  // Arriving at Works completes the journey and underlines the work.
  await page.evaluate(() => {
    const visual = document.querySelector('.rd-work-visual')
    if (visual) {
      const rect = visual.getBoundingClientRect()
      const y = rect.top + window.scrollY + rect.height / 2 - window.innerHeight * 0.52
      window.scrollTo(0, Math.max(0, y))
    }
  })
  await expect.poll(readProgress, { timeout: 5_000 }).toBeGreaterThan(0.9)
  await expect(page.locator('.rd-work')).toHaveClass(/is-arrived/)
})

test('the works visual is one picture, uncovered inside its own frame', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Journey geometry is checked in Chromium')
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoExpected(page, '/')

  // Exactly one ivRooom logotype exists on the page, and it lives
  // inside the Works frame. The ring's plates are plain glass now:
  // no picture slices ride along the journey (round 24 regression —
  // the slices drew the logo a second time, over the Works
  // heading, at mid-scroll).
  await expect(page.locator('.rd-iv-logo')).toHaveCount(1)
  await expect(page.locator('.rd-work-visual .rd-iv-logo')).toHaveCount(1)
  await expect(page.locator('.rd-plate-slice')).toHaveCount(0)

  const endScroll = await page.evaluate(() => {
    const visual = document.querySelector('.rd-work-visual')
    if (!visual) return 0
    const rect = visual.getBoundingClientRect()
    return Math.max(0, rect.top + window.scrollY + rect.height / 2 - window.innerHeight * 0.52)
  })
  expect(endScroll).toBeGreaterThan(0)

  // Rects are read in document space (bounding rect + scroll
  // offset). getBoundingClientRect is viewport-relative: the very
  // same picture reports a different y at every scroll position,
  // so comparing viewport rects between the 90% and 100% samples
  // measures the scroll itself (0.1 × endScroll ≈ 153px), not any
  // movement of the picture. Document space is where the picture
  // either stays put or jumps — that is what the arrival
  // assertions below are about. (Round 25: the CI failure was
  // exactly the scroll delta while the document-space position
  // never moved.)
  const logoRect = () =>
    page.evaluate(() => {
      const el = document.querySelector('.rd-work-visual .rd-iv-logo')
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: r.x + window.scrollX,
        y: r.y + window.scrollY,
        width: r.width,
        height: r.height,
      }
    })
  const frameRect = () =>
    page.evaluate(() => {
      const el = document.querySelector('.rd-work-visual')
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: r.x + window.scrollX,
        y: r.y + window.scrollY,
        width: r.width,
        height: r.height,
      }
    })

  // Scroll to a journey fraction, then wait for the page to
  // settle there: the scroll position stops moving and the
  // picture's document-space rect reads the same twice in a row.
  // (A fixed sleep can catch a reveal transition or a font swap
  // above the frame still landing, and measure mid-flight.)
  const settleAt = async (target: number) => {
    await page.evaluate((y) => window.scrollTo(0, y), target)
    let prevScrollY = Number.NaN
    let prevRect: Awaited<ReturnType<typeof logoRect>> = null
    await expect
      .poll(
        async () => {
          const scrollY = await page.evaluate(() => window.scrollY)
          const rect = await logoRect()
          // Two identical reads are not enough on their own: the
          // article's entrance transition holds a ~0.9s delay
          // plateau at translateY(26px) before it moves, and a
          // plateau reads as "settled" twice in a row (round 35 —
          // the 90% sample measured the plateau, the 100% sample
          // the landed position, and the picture appeared to jump
          // exactly 26px). The article's subtree must also have no
          // animation still running.
          const animating = await page.evaluate(() => {
            const visual = document.querySelector('.rd-work-visual')
            const host = visual?.closest('article') ?? visual
            if (!host) return -1
            return host.getAnimations({ subtree: true }).filter((a) => a.playState === 'running')
              .length
          })
          const settled =
            rect !== null &&
            prevRect !== null &&
            animating === 0 &&
            Math.abs(scrollY - prevScrollY) < 1 &&
            Math.abs(rect.x - prevRect.x) < 0.5 &&
            Math.abs(rect.y - prevRect.y) < 0.5 &&
            Math.abs(rect.width - prevRect.width) < 0.5
          prevScrollY = scrollY
          prevRect = rect
          return settled
        },
        { timeout: 5_000, intervals: [150] },
      )
      .toBe(true)
  }

  // At every sampled point of the journey the picture stays inside
  // its frame — nothing leaks onto the heading or the copy.
  let rectAt90: Awaited<ReturnType<typeof logoRect>> = null
  for (const frac of [0.35, 0.55, 0.7, 0.85, 0.9, 1]) {
    await settleAt(endScroll * frac)
    const logo = await logoRect()
    const frame = await frameRect()
    expect(logo, `logo present at ${frac}`).not.toBeNull()
    expect(frame, `frame present at ${frac}`).not.toBeNull()
    expect(logo!.x, `logo left inside frame at ${frac}`).toBeGreaterThanOrEqual(frame!.x - 1)
    expect(logo!.y, `logo top inside frame at ${frac}`).toBeGreaterThanOrEqual(frame!.y - 1)
    expect(logo!.x + logo!.width, `logo right inside frame at ${frac}`).toBeLessThanOrEqual(
      frame!.x + frame!.width + 1,
    )
    expect(logo!.y + logo!.height, `logo bottom inside frame at ${frac}`).toBeLessThanOrEqual(
      frame!.y + frame!.height + 1,
    )
    if (frac === 0.9) rectAt90 = logo
    if (frac === 1) {
      // Arrival does not move the picture: the last stretch of the
      // journey changes only the frosted strips over it.
      expect(Math.abs(logo!.x - rectAt90!.x)).toBeLessThanOrEqual(2)
      expect(Math.abs(logo!.y - rectAt90!.y)).toBeLessThanOrEqual(2)
      expect(Math.abs(logo!.width - rectAt90!.width)).toBeLessThanOrEqual(2)
    }
  }

  // By the end of the journey the frosted strips have opened: no
  // strip still covers the picture.
  const stripCover = await page.evaluate(() => {
    let worst = 0
    document.querySelectorAll('.rd-reveal-strip').forEach((strip) => {
      const cs = getComputedStyle(strip)
      const m = new DOMMatrixReadOnly(cs.transform)
      worst = Math.max(worst, Math.abs(m.a) * Number.parseFloat(cs.opacity))
    })
    return worst
  })
  expect(stripCover).toBeLessThan(0.05)
})

test('works command: the glass never crosses the works heading while visible', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Journey is checked in Chromium')
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoExpected(page, '/')

  const input = page.getByLabel('コマンドを入力')
  await input.click()
  await input.fill('works')
  await input.press('Enter')

  // Sample the whole smooth-scroll ride: whenever the ring's box
  // crosses the Works heading or its lead, the ring must already
  // have faded to a ghost — the heading keeps a clean white field
  // (round 24 regression: a visible logo crossed this text).
  const article = page.locator('#works .rd-work').first()
  let crossedWhileVisible = false
  const deadline = Date.now() + 9_000
  while (Date.now() < deadline) {
    const state = await page.evaluate(() => {
      const ring = document.querySelector('.rd-ring')
      const heading = document.querySelector('#works-title')
      const lead = document.querySelector('#works .rd-lead')
      if (!ring || !heading) return { done: false, crossed: false }
      const rr = ring.getBoundingClientRect()
      const opacity = Number.parseFloat(getComputedStyle(ring).opacity)
      const hits = (el: Element | null) => {
        if (!el) return false
        const r = el.getBoundingClientRect()
        return rr.left < r.right && rr.right > r.left && rr.top < r.bottom && rr.bottom > r.top
      }
      const articleEl = document.querySelector('#works .rd-work')
      const ar = articleEl?.getBoundingClientRect()
      return {
        done: !!ar && ar.top < window.innerHeight * 0.9 && ar.bottom > 0,
        crossed: (hits(heading) || hits(lead)) && opacity > 0.25,
      }
    })
    if (state.crossed) crossedWhileVisible = true
    if (state.done) break
    await page.waitForTimeout(120)
  }
  await expect(article).toBeVisible()
  expect(crossedWhileVisible).toBe(false)
})

test('works arrival opens the picture completely at the anchor stop', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Journey is checked in Chromium')
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoExpected(page, '/')

  // The anchor stop for #works, derived from the live layout the
  // same way the browser derives it: the section's document top,
  // lifted by the root scroller's scroll-padding and the
  // section's scroll-margin, clamped to the scrollable range.
  // Nothing here is a fixed pixel count.
  const measureAnchorStop = () =>
    page.evaluate(() => {
      const section = document.querySelector('#works')
      if (!section) return 0
      const docTop = section.getBoundingClientRect().top + window.scrollY
      const padTop =
        Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      const marginTop = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      return Math.min(Math.max(docTop - padTop - marginTop, 0), maxScroll)
    })

  // gotoExpected returns at the navigation commit, while the page
  // is still its loading shell: #works does not exist yet and the
  // document is exactly one viewport tall, so a one-shot measure
  // taken there reads 0 even though the settled stop is well past
  // zero. The shell is then replaced in stages, and a provisional
  // stage can hold long enough to look stable, so wait for the
  // document load and webfont swap to finish first, then poll the
  // same measure until it is positive and unchanged between two
  // consecutive readings — i.e. the layout has actually settled.
  // The assertion itself (> 0) and every threshold below are
  // unchanged.
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('#works')).toBeAttached()
  let anchorStop = 0
  await expect
    .poll(
      async () => {
        const next = await measureAnchorStop()
        const settled = next > 0 && next === anchorStop
        anchorStop = next
        return settled
      },
      { timeout: 10_000, intervals: [200] },
    )
    .toBe(true)
  expect(anchorStop).toBeGreaterThan(0)

  const readReveal = () =>
    page.evaluate(() => {
      const pageEl = document.querySelector('.rd-page')
      const value = pageEl ? getComputedStyle(pageEl).getPropertyValue('--j-reveal') : ''
      return Number.parseFloat(value)
    })
  const stripCover = () =>
    page.evaluate(() => {
      let worst = 0
      document.querySelectorAll('.rd-reveal-strip').forEach((strip) => {
        const cs = getComputedStyle(strip)
        const m = new DOMMatrixReadOnly(cs.transform)
        worst = Math.max(worst, Math.abs(m.a) * Number.parseFloat(cs.opacity))
      })
      return worst
    })
  const settledScrollY = async () => {
    let prev = -1
    await expect
      .poll(
        async () => {
          const y = await page.evaluate(() => window.scrollY)
          const stable = Math.abs(y - prev) < 0.6
          prev = y
          return stable
        },
        { timeout: 12_000, intervals: [200] },
      )
      .toBe(true)
    return prev
  }
  // The stability poll alone can declare "at rest" before a scroll
  // has even started: the terminal waits ~450ms before calling
  // scrollIntoView, and an anchor jump lands only once the target
  // is parsed. Wait until the position has actually left `fromY`
  // before judging where it came to rest.
  const waitForScrollStart = async (fromY: number) => {
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - fromY) > 0.6, {
        timeout: 10_000,
        intervals: [100],
      })
      .toBe(true)
  }

  // Arrive by the terminal's works command (chip and Enter share
  // this path): the scroll comes to rest at the anchor stop, and
  // there the picture must be fully opened — round 26 regression:
  // keyed to the journey's own end, the reveal stopped at 0.939
  // and the last frosted strip stayed as a thin vertical line.
  const input = page.getByLabel('コマンドを入力')
  await input.click()
  await input.fill('works')
  await input.press('Enter')
  await waitForScrollStart(0)
  const stopY = await settledScrollY()
  expect(Math.abs(stopY - anchorStop)).toBeLessThanOrEqual(2)
  await expect.poll(readReveal, { timeout: 5_000 }).toBeGreaterThanOrEqual(0.999)
  expect(await stripCover()).toBeLessThan(0.05)

  // Reverse scrolling closes the picture again, continuously:
  // the same position always shows the same state.
  await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, stopY - 260))
  await settledScrollY()
  expect(await readReveal()).toBeLessThan(0.98)

  // A direct /#works arrival lands on the same stop and the same
  // fully opened picture.
  await page.goto('/#works')
  await waitForScrollStart(0)
  await settledScrollY()
  await expect.poll(readReveal, { timeout: 5_000 }).toBeGreaterThanOrEqual(0.999)
  expect(await stripCover()).toBeLessThan(0.05)
})

test('works arrival at short and tablet sizes: link in view, rim gone', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Journey is checked in Chromium')

  // The same anchor-stop discipline as the 1440 arrival test,
  // re-derived from the live layout at each size — no fixed
  // pixel counts anywhere.
  const measureAnchorStop = () =>
    page.evaluate(() => {
      const section = document.querySelector('#works')
      if (!section) return 0
      const docTop = section.getBoundingClientRect().top + window.scrollY
      const padTop =
        Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      const marginTop = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      return Math.min(Math.max(docTop - padTop - marginTop, 0), maxScroll)
    })
  const settledAnchorStop = async () => {
    let prev = 0
    await expect
      .poll(
        async () => {
          const next = await measureAnchorStop()
          const settled = next > 0 && next === prev
          prev = next
          return settled
        },
        { timeout: 10_000, intervals: [200] },
      )
      .toBe(true)
    return prev
  }
  const settledScrollY = async () => {
    let prev = -1
    await expect
      .poll(
        async () => {
          const y = await page.evaluate(() => window.scrollY)
          const stable = Math.abs(y - prev) < 0.6
          prev = y
          return stable
        },
        { timeout: 12_000, intervals: [200] },
      )
      .toBe(true)
    return prev
  }
  const readVar = (name: string) =>
    page.evaluate((n) => {
      const pageEl = document.querySelector('.rd-page')
      const value = pageEl ? getComputedStyle(pageEl).getPropertyValue(n) : ''
      return Number.parseFloat(value)
    }, name)
  const stripCover = () =>
    page.evaluate(() => {
      let worst = 0
      document.querySelectorAll('.rd-reveal-strip').forEach((strip) => {
        const cs = getComputedStyle(strip)
        const m = new DOMMatrixReadOnly(cs.transform)
        worst = Math.max(worst, Math.abs(m.a) * Number.parseFloat(cs.opacity))
      })
      return worst
    })

  // Round 29 regressions, one per size: at 1280×720 the link used
  // to rest below the fold and a tenth of the rim stayed drawn;
  // at 768×1024 the fixed toast landed on the link; at 390×844
  // the link's lower half left the screen.
  for (const size of [
    { width: 1280, height: 720 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size)
    await gotoExpected(page, '/')
    await page.waitForLoadState('load')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('#works')).toBeAttached()
    const anchorStop = await settledAnchorStop()

    // Arrive by the works chip, watching the fixed toast (wide
    // layouts only) the whole way down: whenever it is on screen
    // its rectangle must stay clear of the link's.
    let toastOverlap = 0
    let toastSeen = false
    const chip = page.locator('.terminal-chips button', { hasText: /\bworks\b/ }).first()
    await chip.click()
    // The terminal waits ~450ms before it starts scrolling, and
    // a stability poll alone would declare "at rest" before the
    // scroll has even begun. "Past the top" is not a safe sign
    // that it has begun, either: Playwright's click first
    // scrolls the chip into view, which at 768×1024 leaves the
    // page at y=8 — already past the top — so under CI timing
    // the settle poll read that offset as the stop (stopY 8
    // against an anchor stop of ~1130: |diff| 1121.9375) while
    // the real scroll landed exactly on the anchor stop moments
    // later. Wait until the position has actually left the
    // post-click position — the arrival test's waitForScrollStart
    // discipline — before judging where it came to rest.
    const startY = await page.evaluate(() => window.scrollY)
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - startY) > 0.6, {
        timeout: 10_000,
        intervals: [100],
      })
      .toBe(true)
    const watch = setInterval(() => {
      void page
        .evaluate(() => {
          const t = document.querySelector('.achievement-toast')
          const link = Array.from(document.querySelectorAll('#works .rd-work .rd-text-link')).find(
            (a) => (a.textContent || '').includes('詳しく見る'),
          )
          if (!t || !link || getComputedStyle(t).visibility !== 'visible') return null
          const tr = t.getBoundingClientRect()
          if (tr.width === 0 || tr.height === 0) return null
          const lr = link.getBoundingClientRect()
          const ix = Math.max(0, Math.min(tr.right, lr.right) - Math.max(tr.left, lr.left))
          const iy = Math.max(0, Math.min(tr.bottom, lr.bottom) - Math.max(tr.top, lr.top))
          return ix * iy
        })
        .then((value) => {
          if (value !== null) {
            toastSeen = true
            toastOverlap = Math.max(toastOverlap, value)
          }
        })
        .catch(() => undefined)
    }, 150)
    const stopY = await settledScrollY()
    clearInterval(watch)
    expect(Math.abs(stopY - anchorStop)).toBeLessThanOrEqual(2)
    await expect.poll(() => readVar('--j-reveal'), { timeout: 5_000 }).toBeGreaterThanOrEqual(0.999)
    // The rim's leftover light ends WITH the arrival, not with
    // the ring's own progress: at the stop it is exactly gone.
    expect(await readVar('--j-rim')).toBeLessThanOrEqual(0.02)
    expect(await stripCover()).toBeLessThan(0.05)
    expect(toastOverlap).toBe(0)
    if (size.width > 1023) expect(toastSeen).toBe(true)

    // The whole link — not just its centre — is inside the
    // viewport at the moment of arrival.
    const linkRect = await page.evaluate(() => {
      const link = Array.from(document.querySelectorAll('#works .rd-work .rd-text-link')).find(
        (a) => (a.textContent || '').includes('詳しく見る'),
      )
      if (!link) return null
      const r = link.getBoundingClientRect()
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }
    })
    expect(linkRect).not.toBeNull()
    expect(linkRect!.top).toBeGreaterThanOrEqual(0)
    expect(linkRect!.bottom).toBeLessThanOrEqual(size.height)
    expect(linkRect!.left).toBeGreaterThanOrEqual(0)
    expect(linkRect!.right).toBeLessThanOrEqual(size.width)

    // At tablet width the single column centres the picture and
    // the text block on the same measure: their outer edges line
    // up instead of the picture hugging the left margin.
    if (size.width === 768) {
      const edges = await page.evaluate(() => {
        const visual = document.querySelector('#works .rd-work-visual')?.getBoundingClientRect()
        const body = document.querySelector('#works .rd-work-body')?.getBoundingClientRect()
        if (!visual || !body) return null
        return { vl: visual.left, vr: visual.right, bl: body.left, br: body.right }
      })
      expect(edges).not.toBeNull()
      expect(Math.abs(edges!.vl - edges!.bl)).toBeLessThanOrEqual(2)
      expect(Math.abs(edges!.vr - edges!.br)).toBeLessThanOrEqual(2)
    }
  }
})

test('the unlock announcement follows the layout, not the old 640px line', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Checked in Chromium')
  // Round 29: the fixed toast and the in-article mark trade
  // places where the Works layout itself changes — the
  // single-column layout (≤1023px) announces beside the work,
  // wider layouts keep the fixed toast. The old 640px switch is
  // gone: 640 and 641 behave the same, and so do 1023 and 1024
  // on their own sides of the real boundary.
  for (const width of [640, 641, 1023, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    await gotoExpected(page, '/')
    await page.evaluate(() => localStorage.clear())
    await gotoExpected(page, '/')
    const article = page.locator('#works .rd-work').first()
    await article.scrollIntoViewIfNeeded()
    if (width <= 1023) {
      await expect(page.locator('.rd-work-achieve')).toBeVisible({ timeout: 8_000 })
      await expect(page.locator('.achievement-toast')).toBeHidden()
    } else {
      await expect(page.locator('.achievement-toast')).toBeVisible({ timeout: 8_000 })
      await expect(page.locator('.rd-work-achieve')).toBeHidden()
    }
  }
})

test('rotating the viewport keeps the works arrival exact', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Journey is checked in Chromium')
  await page.setViewportSize({ width: 390, height: 844 })
  await gotoExpected(page, '/')
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)

  const measureAnchorStop = () =>
    page.evaluate(() => {
      const section = document.querySelector('#works')
      if (!section) return 0
      const docTop = section.getBoundingClientRect().top + window.scrollY
      const padTop =
        Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      const marginTop = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      return Math.min(Math.max(docTop - padTop - marginTop, 0), maxScroll)
    })
  const settledAnchorStop = async () => {
    let prev = 0
    await expect
      .poll(
        async () => {
          const next = await measureAnchorStop()
          const settled = next > 0 && next === prev
          prev = next
          return settled
        },
        { timeout: 10_000, intervals: [200] },
      )
      .toBe(true)
    return prev
  }
  const readVar = (name: string) =>
    page.evaluate((n) => {
      const pageEl = document.querySelector('.rd-page')
      const value = pageEl ? getComputedStyle(pageEl).getPropertyValue(n) : ''
      return Number.parseFloat(value)
    }, name)

  await settledAnchorStop()
  const chip = page.locator('.terminal-chips button', { hasText: /\bworks\b/ }).first()
  await chip.click()
  await expect.poll(() => readVar('--j-reveal'), { timeout: 10_000 }).toBeGreaterThanOrEqual(0.999)

  // Rotate: the geometry is re-measured for the new viewport,
  // and the same stop again means reveal complete, rim gone.
  await page.setViewportSize({ width: 844, height: 390 })
  const rotatedStop = await settledAnchorStop()
  await page.evaluate((y) => window.scrollTo(0, y), rotatedStop)
  await expect.poll(() => readVar('--j-reveal'), { timeout: 5_000 }).toBeGreaterThanOrEqual(0.999)
  expect(await readVar('--j-rim')).toBeLessThanOrEqual(0.02)
})

test('a mid-journey reload restores the same pose at the same position', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Journey is checked in Chromium')
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoExpected(page, '/')
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)

  const measureAnchorStop = () =>
    page.evaluate(() => {
      const section = document.querySelector('#works')
      if (!section) return 0
      const docTop = section.getBoundingClientRect().top + window.scrollY
      const padTop =
        Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      const marginTop = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      return Math.min(Math.max(docTop - padTop - marginTop, 0), maxScroll)
    })
  let prev = 0
  await expect
    .poll(
      async () => {
        const next = await measureAnchorStop()
        const settled = next > 0 && next === prev
        prev = next
        return settled
      },
      { timeout: 10_000, intervals: [200] },
    )
    .toBe(true)

  // Park mid-journey, then reload: the browser restores the
  // scroll position, and the pose must be the pure function of
  // that position — the reveal the ramp predicts for it — not
  // whatever the journey happened to be showing before.
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(prev * 0.55))
  await page.waitForTimeout(400)
  await reloadExpected(page, '/')
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)
  const state = await page.evaluate(() => {
    const section = document.querySelector('#works')
    const pageEl = document.querySelector('.rd-page')
    if (!section || !pageEl) return null
    const docTop = section.getBoundingClientRect().top + window.scrollY
    const padTop =
      Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const marginTop = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight
    const stop = Math.min(Math.max(docTop - padTop - marginTop, 0), maxScroll)
    const stopP = Math.min(1, Math.max(0, window.scrollY / stop))
    const t = Math.min(1, Math.max(0, (stopP - 0.6) / 0.4))
    const expected = t * t * (3 - 2 * t)
    const reveal = Number.parseFloat(getComputedStyle(pageEl).getPropertyValue('--j-reveal'))
    return { expected, reveal }
  })
  expect(state).not.toBeNull()
  expect(Math.abs(state!.reveal - state!.expected)).toBeLessThanOrEqual(0.03)
})

test('a chip clicked the moment it exists in the document still runs', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Checked in Chromium')
  // gotoExpected returns at the navigation commit; the chips are
  // part of the server-rendered document, so click the works
  // chip at the first moment it can be found — before any
  // settling waits — and require the command to actually run:
  // the terminal echoes it and the page starts for Works.
  await gotoExpected(page, '/')
  const chipHandle = await page.waitForSelector('.terminal-chips button', { state: 'attached' })
  await chipHandle.evaluate((el) => {
    const chip = Array.from(document.querySelectorAll('.terminal-chips button')).find((b) =>
      /\bworks\b/.test(b.textContent || ''),
    )
    ;((chip ?? el) as HTMLElement).click()
  })
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const log = document.querySelector('.deploy-terminal [role="log"]')?.textContent ?? ''
          return /\$\s*works/.test(log)
        }),
      { timeout: 10_000, intervals: [150] },
    )
    .toBe(true)
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000, intervals: [150] })
    .toBeGreaterThan(4)
})

test('the works unlock is announced beside the work and never covers the 詳しく見る link', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-webkit', 'Single-column announcement only')
  await gotoExpected(page, '/')

  // Bring the featured work into view: its achievement unlock
  // fires on this arrival in a fresh session. In the
  // single-column layout (round 29) the announcement is a mark
  // beside the work's own label — the fixed toast is not shown
  // at this width at all, so nothing can sit on the link — while
  // the mark itself, a role="status" live region, still
  // announces the unlock.
  const article = page.locator('#works .rd-work').first()
  await article.scrollIntoViewIfNeeded()
  const mark = page.locator('.rd-work-achieve')
  await expect(mark).toBeVisible({ timeout: 8_000 })
  await expect(mark).toContainText('ACHIEVEMENT')
  await expect(page.locator('.achievement-toast')).toBeHidden()
  // The spoken announcement is carried by the mark itself:
  // role="status" is a live region with aria-live="polite" by
  // definition, the same carrier the fixed toast uses on wide
  // layouts. (This test originally looked for a separate
  // `.achievement-toasts` container with an explicit aria-live
  // attribute; no such element has ever been rendered — the
  // unlock's live region moved to the mark in round 29, and the
  // assertion now checks the element that actually announces.)
  await expect(mark).toHaveAttribute('role', 'status')

  const link = article.getByRole('link', { name: /詳しく見る/ })
  await expect(link).toBeAttached()

  // The article is still finishing its reveal when the toast
  // fires: [data-reveal] elements ride a translateY(26px) → 0
  // transition, so the link is still travelling to its resting
  // place. Measuring its centre — and tapping it — mid-flight
  // judges a position the link only passes through: on deploy
  // previews that transient centre sits in the bottom strip the
  // host's preview toolbar occupies, which is not part of the
  // page (and absent in production, where the same mid-flight
  // centre hit-tests to the link itself). Rect stability alone
  // cannot detect the flight: the reveal transition opens with a
  // delay during which the rect is perfectly still while the
  // transition is already running (measured: currentTime pinned
  // at 0 for ~0.9s, then the move). So wait until the article
  // reports no running animations AND the link's rect is
  // identical across two consecutive readings — the layout has
  // actually settled — the same discipline the arrival test above
  // uses for its anchor measure. The mark stays lit for 4.4s,
  // well past this settle, and is asserted visible again right
  // after, so every check below still runs while the unlock is
  // being announced. No assertion changes.
  const readSettleState = () =>
    page.evaluate(() => {
      const art = document.querySelector('#works .rd-work')
      const linkEl = Array.from(document.querySelectorAll('#works .rd-work .rd-text-link')).find(
        (a) => (a.textContent || '').includes('詳しく見る'),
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
  // itself must sit inside the viewport — round 26 regression:
  // docked at the bottom-left, the fixed toast sat on the link,
  // which comes to rest in the bottom strip of a phone screen on
  // this arrival. Round 29 moves the announcement into the
  // article's own first row, beside the classification label.
  const overlap = await page.evaluate(() => {
    const t = document.querySelector('.rd-work-achieve')?.getBoundingClientRect()
    const links = Array.from(document.querySelectorAll('#works .rd-work .rd-text-link'))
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
  // reaches it, and keyboard focus can land on it — all while the
  // unlock is still being announced.
  const centre = await link.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  })
  const hit = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y)
    const link = Array.from(document.querySelectorAll('#works .rd-work .rd-text-link')).find((a) =>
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

test('reduced motion keeps a still ring poster and a working page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.rd-ring')).toBeAttached()
  await expect(page.getByRole('heading', { name: /いゔる/ }).first()).toBeVisible()
  // No journey is driven: progress stays at the poster pose.
  const progress = await page.evaluate(() => {
    const pageEl = document.querySelector('.rd-page')
    return pageEl ? getComputedStyle(pageEl).getPropertyValue('--j-p').trim() : 'missing'
  })
  expect(progress).toBe('0')
  await expect(page.locator('.rd-work-visual')).toBeAttached()
})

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

  // Navigate once, then close: the shelf list must show the same
  // item the theater left on, focus must return to the period,
  // and the scroll lock must be gone.
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('.th-item-title')).toHaveText('崩壊：スターレイル')
  await dialog.getByRole('button', { name: /閉じる/ }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveClass(/th-lock/)
  await expect(period).toBeFocused()
  await expect(page.locator('.rd-shelf-panel-title')).toHaveText('崩壊：スターレイル')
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
  await page.locator('.rd-shelf-row').nth(3).click()
  await page.getByRole('button', { name: /劇場で見る/ }).click()
  const dialog = page.getByRole('dialog', { name: '好きなもの劇場' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.th-item-title')).toHaveText('VALORANT')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('the play corner draws in place instead of travelling to the terminal', async ({ page }) => {
  await gotoExpected(page, '/')
  const play = page.locator('.rd-play')
  await play.scrollIntoViewIfNeeded()
  await play.locator('.rd-play-buttons button').first().click()
  await expect(play.locator('.rd-play-log')).toBeVisible()
  await expect(play.locator('.dp-paper')).toHaveCount(1)
  // The terminal never came into view: the draw stayed here.
  const terminalBox = await page.locator('.deploy-terminal').boundingBox()
  expect(terminalBox).not.toBeNull()
  expect((terminalBox?.y ?? 0) + (terminalBox?.height ?? 0)).toBeLessThanOrEqual(0)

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

// --- Round 35: the grand renewal -------------------------------------------
// The second half of the page is recomposed (shelf ahead of WHAT I
// DO, a curtained stage, the About frame, the sideways Latest) and
// one progress value (--sp, SectionMotion) draws its lines. These
// tests pin the composition and each gimmick's contract.

test('the renewal recomposes the second act: shelf, stage, frame, contact', async ({ page }) => {
  await gotoExpected(page, '/')
  // Wait until the recomposed sections are actually in the
  // document: measuring earlier reads a not-yet-mounted section
  // as Infinity, which says nothing about the order.
  for (const id of ['works', 'shelf', 'what-i-do', 'about', 'faq', 'contact']) {
    await expect(page.locator(`#${id}`)).toBeAttached()
  }
  const order = await page.evaluate(() => {
    // LATEST is not in the list: it renders only when the CMS has
    // content, so its absence here says nothing about the order.
    const ids = ['works', 'shelf', 'what-i-do', 'about', 'faq', 'contact']
    return ids.map((id) => {
      const el = document.getElementById(id)
      return el ? el.getBoundingClientRect().top + window.scrollY : Number.POSITIVE_INFINITY
    })
  })
  for (let i = 1; i < order.length; i++) {
    expect(order[i], 'sections keep the recomposed order').toBeGreaterThan(order[i - 1])
  }
  await expect(page.locator('.rd-veil')).toHaveCount(2)
})

test('section hairlines draw in as their heads arrive (--sp)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Line drawing is checked in Chromium')
  await gotoExpected(page, '/')
  const contactHead = page.locator('#contact .rd-section-head')
  // Far below the fold at load: its line has not been drawn yet.
  const before = await contactHead.evaluate((el) =>
    Number.parseFloat(el.style.getPropertyValue('--sp') || '0'),
  )
  expect(before).toBeLessThan(0.05)
  // Bring the head to reading height (a quarter down the viewport)
  // — the position its progress is keyed to — and let it finish.
  await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('#contact .rd-section-head')!
    const docTop = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({
      top: docTop - window.innerHeight * 0.25,
      behavior: 'instant' as ScrollBehavior,
    })
  })
  await page.waitForFunction(
    () =>
      Number.parseFloat(
        document
          .querySelector<HTMLElement>('#contact .rd-section-head')!
          .style.getPropertyValue('--sp') || '0',
      ) >= 0.99,
    { timeout: 8000 },
  )
  const drawn = await contactHead.evaluate((el) => {
    const m = new DOMMatrixReadOnly(getComputedStyle(el, '::after').transform)
    return m.a
  })
  expect(drawn).toBeGreaterThan(0.95)
})

test('the what-i-do curtain opens as the stage arrives', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Curtain is checked in Chromium')
  await gotoExpected(page, '/')
  const stage = page.locator('[data-curtain]')
  await expect(stage).toHaveClass(/is-armed/)
  await expect(stage).not.toHaveClass(/is-open/)
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveClass(/is-open/, { timeout: 8000 })
  // Once open, the left curtain is parked off the stage's left edge.
  await page.waitForFunction(
    () => {
      const s = document.querySelector('[data-curtain]')!
      const c = s.querySelector('.rd-curtain-left')!
      return c.getBoundingClientRect().right <= s.getBoundingClientRect().left + 4
    },
    { timeout: 8000 },
  )
  await expect(page.locator('.rd-row').first()).toBeVisible()
})

test('the about frame turns its pictures with tabs and arrow keys', async ({ page }) => {
  await gotoExpected(page, '/')
  const frame = page.locator('.rd-frame')
  await frame.scrollIntoViewIfNeeded()
  await expect(frame).toHaveClass(/is-live/)
  const philosophy = page.locator('#rd-frame-panel-philosophy')
  const code = page.locator('#rd-frame-panel-code')
  const stack = page.locator('#rd-frame-panel-stack')
  await expect(philosophy).toBeVisible()
  await expect(code).toBeHidden()
  await expect(stack).toBeHidden()
  // Document-space geometry (viewport boxes move with scroll
  // clamping when the page's height changes between panels). The
  // "before" read waits for the section's entrance motion above
  // the frame to finish: getBoundingClientRect includes ancestor
  // transforms, so a reveal still landing overhead reads as the
  // frame itself having moved (round 35: 14px of a 24px rise).
  let prevTop = Number.NaN
  await expect
    .poll(
      async () => {
        const top = await frame.evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
        const stable = Math.abs(top - prevTop) <= 0.5
        prevTop = top
        return stable
      },
      { timeout: 8000, intervals: [250] },
    )
    .toBe(true)
  const geoBefore = await frame.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { docTop: r.top + window.scrollY, x: r.x, width: r.width }
  })
  await page.getByRole('tab', { name: 'コード' }).click()
  await expect(code).toBeVisible()
  await expect(philosophy).toBeHidden()
  await expect(code.locator('.rd-code')).toContainText('understand();')
  // The frame itself never moves: only the picture inside turns.
  const geoAfter = await frame.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { docTop: r.top + window.scrollY, x: r.x, width: r.width }
  })
  expect(Math.abs(geoAfter.x - geoBefore.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(geoAfter.docTop - geoBefore.docTop)).toBeLessThanOrEqual(1)
  expect(Math.abs(geoAfter.width - geoBefore.width)).toBeLessThanOrEqual(1)
  // Arrow keys walk the tabs.
  await page.getByRole('tab', { name: 'コード' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(stack).toBeVisible()
  await expect(page.getByRole('tab', { name: '技術スタック' })).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(code).toBeVisible()
})

test('a committed shelf choice sends one wave across the rows', async ({ page }) => {
  await gotoExpected(page, '/')
  const layout = page.locator('.rd-shelf-layout')
  await layout.scrollIntoViewIfNeeded()
  await page.locator('.rd-shelf-row').nth(4).click()
  await expect(layout).toHaveClass(/is-waving/)
  await expect(page.locator('.rd-shelf-panel-title')).toHaveText('Minecraft')
  // The wave is one pass: the class is gone again shortly after.
  await expect(layout).not.toHaveClass(/is-waving/, { timeout: 4000 })
})

test('the player card answers a press with one light wave', async ({ page }) => {
  await gotoExpected(page, '/')
  const card = page.locator('#player-card')
  await card.scrollIntoViewIfNeeded()
  await card.click({ position: { x: 40, y: 24 } })
  await expect(card).toHaveClass(/is-tapped/)
  await expect(card).not.toHaveClass(/is-tapped/, { timeout: 4000 })
})

test('reduced motion keeps the renewal in its finished still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoExpected(page, '/')
  // Wait for the sections to be in the document before measuring:
  // an early evaluate would find no sprogs at all, and "every" on
  // an empty list proves nothing.
  await expect(page.locator('[data-curtain]')).toHaveCount(1)
  await expect(page.locator('[data-sprog]').first()).toBeAttached()
  const state = await page.evaluate(() => {
    const sprogs = Array.from(document.querySelectorAll<HTMLElement>('[data-sprog]'))
    const stage = document.querySelector('[data-curtain]')
    return {
      sprogCount: sprogs.length,
      allSp1: sprogs.every((el) => el.style.getPropertyValue('--sp') === '1'),
      curtainArmed: stage?.classList.contains('is-armed') ?? null,
    }
  })
  expect(state.sprogCount).toBeGreaterThan(0)
  // SectionMotion writes the finished value from its mount effect;
  // poll for that write instead of racing it.
  await page.waitForFunction(
    () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-sprog]')).every(
        (el) => el.style.getPropertyValue('--sp') === '1',
      ),
    { timeout: 8000 },
  )
  expect(state.curtainArmed).toBe(false)
  // The stage's rows stand open and readable.
  await page.locator('#what-i-do').scrollIntoViewIfNeeded()
  await expect(page.locator('.rd-row').first()).toBeVisible()
  // The frame is tabbed and usable without any drawing-in.
  const frame = page.locator('.rd-frame')
  await frame.scrollIntoViewIfNeeded()
  await page.getByRole('tab', { name: '技術スタック' }).click()
  await expect(page.locator('#rd-frame-panel-stack')).toBeVisible()
})
