import { expect, type Page, type Response } from '@playwright/test'

const remoteNavigationDelayMs = process.env.E2E_BASE_URL ? 100 : 0
const remoteNavigationTimeoutMs = process.env.E2E_BASE_URL ? 12_000 : undefined
const remoteNavigationAttempts = process.env.E2E_BASE_URL ? 2 : 1

async function paceRemoteNavigation(page: Page) {
  if (remoteNavigationDelayMs > 0) {
    await page.waitForTimeout(remoteNavigationDelayMs)
  }
}

async function navigationDiagnostic(response: Response | null) {
  if (!response) return 'navigation returned no response'

  const headers = response.headers()
  let body = ''

  try {
    body = (await response.text()).replace(/\s+/g, ' ').slice(0, 1_000)
  } catch (error) {
    body = `body unavailable: ${String(error)}`
  }

  return [
    `status=${response.status()}`,
    `url=${response.url()}`,
    `content-type=${headers['content-type'] ?? 'unknown'}`,
    `server=${headers.server ?? 'unknown'}`,
    `request-id=${headers['x-nf-request-id'] ?? 'unknown'}`,
    `body=${body}`,
  ].join(' ')
}

async function assertExpectedStatus(
  response: Response | null,
  label: string,
  expectedStatus: number,
) {
  const status = response?.status()
  if (status !== expectedStatus) {
    expect(status, `${label}: ${await navigationDiagnostic(response)}`).toBe(expectedStatus)
  }
}

async function withTransientNavigationRetry<T>(page: Page, navigate: () => Promise<T>): Promise<T> {
  let lastError: unknown

  for (let attempt = 1; attempt <= remoteNavigationAttempts; attempt += 1) {
    try {
      await paceRemoteNavigation(page)
      return await navigate()
    } catch (error) {
      lastError = error
      if (attempt === remoteNavigationAttempts) throw error
    }
  }

  throw lastError
}

export async function gotoExpected(page: Page, url: string, expectedStatus = 200) {
  const response = await withTransientNavigationRetry(page, () =>
    page.goto(url, { waitUntil: 'commit', timeout: remoteNavigationTimeoutMs }),
  )
  await assertExpectedStatus(response, url, expectedStatus)
  return response
}

/**
 * Put away the Netlify collaborator drawer that deploy previews
 * mount over the page. The drawer is a fixed dock — 48px tall
 * and full-width on narrow viewports — at the maximum z-index
 * (2147483647): it lies across the bottom strip of the viewport,
 * exactly where the home chat launcher's click point sits (the
 * launcher's centre is ~13px above the bottom edge), so on a
 * preview every real click aimed at the launcher lands on the
 * drawer instead. That interception, not the site, is what timed
 * the mobile chat test out on preview-smoke. The drawer is
 * preview-only chrome — production and local builds never mount
 * it — so tests dismiss it through its own toggle, the
 * Ctrl/Cmd+\ shortcut Netlify documents for showing and hiding
 * the drawer, and this is a no-op wherever it never appears.
 * The site itself must never hide the drawer from its own CSS;
 * putting it away is the visitor's (here, the test's) action.
 */
export async function dismissNetlifyDrawer(page: Page) {
  const drawer = page.locator('iframe[title="Netlify Drawer"]')
  // The drawer script is injected async and can mount a moment
  // after the document commits; give it a brief chance to show
  // up, then move on — most environments never mount it at all.
  await drawer.waitFor({ state: 'attached', timeout: 2_000 }).catch(() => undefined)
  if ((await drawer.count()) === 0 || !(await drawer.isVisible())) return
  await page.keyboard.press('Control+\\')
  await expect(drawer).toBeHidden()
}

export async function reloadExpected(page: Page, label: string, expectedStatus = 200) {
  const response = await withTransientNavigationRetry(page, () =>
    page.reload({ waitUntil: 'commit', timeout: remoteNavigationTimeoutMs }),
  )
  await assertExpectedStatus(response, `${label} reload`, expectedStatus)
  return response
}
