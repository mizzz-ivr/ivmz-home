export const PAYLOAD_PRODUCTION_ORIGIN = 'https://ivmz.ivrm.jp'

const localOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000']

export type PayloadOriginEnvironment = {
  CONTEXT?: string
  DEPLOY_PRIME_URL?: string
  PAYLOAD_ALLOWED_ORIGINS?: string
  PAYLOAD_BUILD_CONTEXT?: string
  PAYLOAD_BUILD_ORIGIN?: string
  PAYLOAD_PUBLIC_SERVER_URL?: string
}

function normalizeOrigin(value: string): string | undefined {
  try {
    const url = new URL(value)

    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      return undefined
    }

    return url.origin
  } catch {
    return undefined
  }
}

function configuredOrigins(value: string | undefined): string[] {
  if (!value) {
    return []
  }

  return [
    ...new Set(
      value
        .split(',')
        .map((origin) => normalizeOrigin(origin.trim()))
        .filter((origin): origin is string => Boolean(origin)),
    ),
  ]
}

function currentPayloadOriginEnvironment(): PayloadOriginEnvironment {
  return {
    CONTEXT: process.env.CONTEXT,
    DEPLOY_PRIME_URL: process.env.DEPLOY_PRIME_URL,
    PAYLOAD_ALLOWED_ORIGINS: process.env.PAYLOAD_ALLOWED_ORIGINS,
    PAYLOAD_BUILD_CONTEXT: process.env.PAYLOAD_BUILD_CONTEXT,
    PAYLOAD_BUILD_ORIGIN: process.env.PAYLOAD_BUILD_ORIGIN,
    PAYLOAD_PUBLIC_SERVER_URL: process.env.PAYLOAD_PUBLIC_SERVER_URL,
  }
}

export function resolvePayloadAllowedOrigins(
  env: PayloadOriginEnvironment = currentPayloadOriginEnvironment(),
): string[] {
  const context = env.PAYLOAD_BUILD_CONTEXT || env.CONTEXT

  if (context === 'production') {
    return [PAYLOAD_PRODUCTION_ORIGIN]
  }

  if (context === 'deploy-preview' || context === 'branch-deploy') {
    const deployOriginSource = env.PAYLOAD_BUILD_ORIGIN || env.DEPLOY_PRIME_URL
    const deployOrigin = deployOriginSource ? normalizeOrigin(deployOriginSource) : undefined

    return deployOrigin ? [deployOrigin] : []
  }

  const explicitOrigins = configuredOrigins(env.PAYLOAD_ALLOWED_ORIGINS)
  return explicitOrigins.length > 0 ? explicitOrigins : [...localOrigins]
}

export type LivePreviewRequestHeaders = {
  get(name: string): string | null
}

const livePreviewLocalBaseURL = 'http://127.0.0.1:3000'

function originFromRequestHeaders(
  headers: LivePreviewRequestHeaders | null | undefined,
): string | undefined {
  if (!headers) {
    return undefined
  }

  const host = (headers.get('x-forwarded-host') ?? headers.get('host'))?.split(',')[0]?.trim()

  if (!host || !/^[a-z0-9.-]+(?::\d+)?$/i.test(host)) {
    return undefined
  }

  const forwardedProto = headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase()
  const proto =
    forwardedProto === 'http' || forwardedProto === 'https'
      ? forwardedProto
      : host.startsWith('localhost') || host.startsWith('127.0.0.1')
        ? 'http'
        : 'https'

  return `${proto}://${host}`
}

/**
 * Base URL for Live Preview links (spike, Issue #218).
 *
 * Payload executes the livePreview.url function on the server while the
 * admin builds the document form state, so the request that loaded the
 * admin is the most reliable source of the origin the editor is actually
 * looking at: it is correct for local dev, branch deploys and deploy
 * previews alike, without depending on PAYLOAD_PUBLIC_SERVER_URL being
 * configured per Netlify context (it is unset for Deploy Previews, which
 * previously made every preview URL fall back to 127.0.0.1:3000).
 * When no usable request origin exists, fall back to the same
 * context-based resolution as the CORS/CSRF allowlist, then to
 * PAYLOAD_PUBLIC_SERVER_URL, and finally to the local dev default.
 */
export function resolveLivePreviewBaseURL(
  headers?: LivePreviewRequestHeaders | null,
  env: PayloadOriginEnvironment = currentPayloadOriginEnvironment(),
): string {
  const requestOrigin = originFromRequestHeaders(headers)

  if (requestOrigin) {
    return requestOrigin
  }

  const context = env.PAYLOAD_BUILD_CONTEXT || env.CONTEXT

  if (context === 'production') {
    return PAYLOAD_PRODUCTION_ORIGIN
  }

  if (context === 'deploy-preview' || context === 'branch-deploy') {
    const deployOriginSource = env.PAYLOAD_BUILD_ORIGIN || env.DEPLOY_PRIME_URL
    const deployOrigin = deployOriginSource ? normalizeOrigin(deployOriginSource) : undefined

    if (deployOrigin) {
      return deployOrigin
    }
  }

  const configuredOrigin = env.PAYLOAD_PUBLIC_SERVER_URL
    ? normalizeOrigin(env.PAYLOAD_PUBLIC_SERVER_URL)
    : undefined

  return configuredOrigin ?? livePreviewLocalBaseURL
}

/**
 * Full Live Preview URL for a document detail path (spike, Issue #218).
 *
 * The URL must enter through the /preview route, which is the only place
 * that enables Next.js draft mode for an authenticated editor. Pointing
 * Live Preview straight at the detail path renders the published document
 * only, so a draft-only document 404s inside the preview iframe and the
 * visual editor never gets a page to annotate. The /preview route takes
 * the target as its `url` query parameter, so the path is encoded whole.
 */
export function buildLivePreviewURL(
  path: string,
  headers?: LivePreviewRequestHeaders | null,
  env: PayloadOriginEnvironment = currentPayloadOriginEnvironment(),
): string {
  return `${resolveLivePreviewBaseURL(headers, env)}/preview?url=${encodeURIComponent(path)}`
}
