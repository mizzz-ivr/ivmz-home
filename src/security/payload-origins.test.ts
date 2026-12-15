import { describe, expect, it } from 'vitest'

import {
  buildLivePreviewURL,
  PAYLOAD_PRODUCTION_ORIGIN,
  resolveLivePreviewBaseURL,
  resolvePayloadAllowedOrigins,
} from './payload-origins'

describe('resolvePayloadAllowedOrigins', () => {
  it('Productionではcanonical originだけを許可する', () => {
    expect(
      resolvePayloadAllowedOrigins({
        CONTEXT: 'production',
        PAYLOAD_ALLOWED_ORIGINS: 'http://localhost:3000,https://attacker.invalid',
      }),
    ).toEqual([PAYLOAD_PRODUCTION_ORIGIN])
  })

  it('Deploy PreviewではDEPLOY_PRIME_URLのoriginだけを許可する', () => {
    expect(
      resolvePayloadAllowedOrigins({
        CONTEXT: 'deploy-preview',
        DEPLOY_PRIME_URL: 'https://deploy-preview-17--ivmz-home.netlify.app/some/path',
        PAYLOAD_ALLOWED_ORIGINS: PAYLOAD_PRODUCTION_ORIGIN,
      }),
    ).toEqual(['https://deploy-preview-17--ivmz-home.netlify.app'])
  })

  it('Netlify Function runtimeではbuild時に固定したPreview originを使う', () => {
    expect(
      resolvePayloadAllowedOrigins({
        PAYLOAD_ALLOWED_ORIGINS: PAYLOAD_PRODUCTION_ORIGIN,
        PAYLOAD_BUILD_CONTEXT: 'deploy-preview',
        PAYLOAD_BUILD_ORIGIN: 'https://deploy-preview-19--ivmz-home.netlify.app/some/path',
      }),
    ).toEqual(['https://deploy-preview-19--ivmz-home.netlify.app'])
  })

  it('build時のProduction contextはruntime fallbackより優先する', () => {
    expect(
      resolvePayloadAllowedOrigins({
        PAYLOAD_ALLOWED_ORIGINS: 'http://localhost:3000,https://attacker.invalid',
        PAYLOAD_BUILD_CONTEXT: 'production',
        PAYLOAD_BUILD_ORIGIN: 'https://unexpected.example.com',
      }),
    ).toEqual([PAYLOAD_PRODUCTION_ORIGIN])
  })

  it('Branch DeployでもDEPLOY_PRIME_URLを優先する', () => {
    expect(
      resolvePayloadAllowedOrigins({
        CONTEXT: 'branch-deploy',
        DEPLOY_PRIME_URL: 'https://security-issue-17--ivmz-home.netlify.app',
      }),
    ).toEqual(['https://security-issue-17--ivmz-home.netlify.app'])
  })

  it('Preview originを解決できない場合は他contextを信頼せずfail closedする', () => {
    expect(
      resolvePayloadAllowedOrigins({
        CONTEXT: 'deploy-preview',
        DEPLOY_PRIME_URL: 'not-a-url',
        PAYLOAD_ALLOWED_ORIGINS: PAYLOAD_PRODUCTION_ORIGIN,
      }),
    ).toEqual([])
  })

  it('local/CIでは明示allowlistを正規化・重複排除する', () => {
    expect(
      resolvePayloadAllowedOrigins({
        PAYLOAD_ALLOWED_ORIGINS:
          'http://localhost:3000/path, http://localhost:3000, ftp://invalid.example.com',
      }),
    ).toEqual(['http://localhost:3000'])
  })

  it('local allowlist未設定時はlocalhostとloopbackを許可する', () => {
    expect(resolvePayloadAllowedOrigins({})).toEqual([
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ])
  })
})

describe('resolveLivePreviewBaseURL', () => {
  it('リクエストのforwarded host/protoからPreview originを組み立てる', () => {
    const headers = new Headers({
      host: 'internal.example.invalid',
      'x-forwarded-host': 'deploy-preview-220--ivmz-home.netlify.app',
      'x-forwarded-proto': 'https',
    })

    expect(resolveLivePreviewBaseURL(headers, {})).toBe(
      'https://deploy-preview-220--ivmz-home.netlify.app',
    )
  })

  it('リクエストhostがlocalhostならhttpにする', () => {
    const headers = new Headers({ host: 'localhost:3000' })

    expect(resolveLivePreviewBaseURL(headers, {})).toBe('http://localhost:3000')
  })

  it('不正なhostヘッダは使わずenv解決へフォールバックする', () => {
    const headers = new Headers({ host: 'evil.example/path' })

    expect(
      resolveLivePreviewBaseURL(headers, {
        CONTEXT: 'deploy-preview',
        DEPLOY_PRIME_URL: 'https://deploy-preview-220--ivmz-home.netlify.app',
      }),
    ).toBe('https://deploy-preview-220--ivmz-home.netlify.app')
  })

  it('リクエストが無いDeploy PreviewではDEPLOY_PRIME_URLを使う', () => {
    expect(
      resolveLivePreviewBaseURL(null, {
        CONTEXT: 'deploy-preview',
        DEPLOY_PRIME_URL: 'https://deploy-preview-220--ivmz-home.netlify.app/some/path',
      }),
    ).toBe('https://deploy-preview-220--ivmz-home.netlify.app')
  })

  it('リクエストが無いProductionではcanonical originを使う', () => {
    expect(resolveLivePreviewBaseURL(null, { CONTEXT: 'production' })).toBe(
      PAYLOAD_PRODUCTION_ORIGIN,
    )
  })

  it('PAYLOAD_PUBLIC_SERVER_URLがあればそれを使う', () => {
    expect(
      resolveLivePreviewBaseURL(null, {
        PAYLOAD_PUBLIC_SERVER_URL: 'https://staging.example.com/preview',
      }),
    ).toBe('https://staging.example.com')
  })

  it('何も解決できない場合はlocal dev既定値にする', () => {
    expect(resolveLivePreviewBaseURL(null, {})).toBe('http://127.0.0.1:3000')
  })
})

describe('buildLivePreviewURL', () => {
  it('詳細パスを/preview経由のURLに包む（draftMode有効化のため）', () => {
    const headers = new Headers({
      'x-forwarded-host': 'deploy-preview-220--ivmz-home.netlify.app',
      'x-forwarded-proto': 'https',
    })

    expect(buildLivePreviewURL('/works/ivmz-home', headers, {})).toBe(
      'https://deploy-preview-220--ivmz-home.netlify.app/preview?url=%2Fworks%2Fivmz-home',
    )
  })

  it('slug側でエンコード済みのパスは二重に崩さずそのまま包む', () => {
    expect(buildLivePreviewURL('/blog/hello%20world', null, { CONTEXT: 'production' })).toBe(
      `${PAYLOAD_PRODUCTION_ORIGIN}/preview?url=%2Fblog%2Fhello%2520world`,
    )
  })
})
