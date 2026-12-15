import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/**
 * Draft preview entry point (spike, Issue #218).
 * Only an authenticated Payload user may enable draft mode; everyone else
 * is sent to the admin login. The target must be a local path so this route
 * cannot be used as an open redirector.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')
  if (!url || !url.startsWith('/') || url.startsWith('//')) {
    return new Response('A local preview url is required.', { status: 400 })
  }

  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) {
    redirect(
      `/admin/login?redirect=${encodeURIComponent(`/preview?url=${encodeURIComponent(url)}`)}`,
    )
  }

  const draft = await draftMode()
  draft.enable()
  redirect(url)
}
