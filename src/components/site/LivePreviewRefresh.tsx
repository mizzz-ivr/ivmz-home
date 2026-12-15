'use client'

import { useRouter } from 'next/navigation'
import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'

/**
 * Stock Payload Live Preview wiring for SSR pages (spike, Issue #218).
 *
 * The admin only starts posting document events once the previewed page
 * reports `ready`, and it expects the page to call `router.refresh()` when a
 * document event (save / save draft / autosave) arrives. Without this
 * component the preview never live-refreshes and editors must reload by
 * hand. `serverURL` must be the exact origin the admin is served from —
 * `RefreshRouteOnSave` drops messages from any other origin — so callers
 * resolve it per request instead of using the canonical site URL.
 */
export function LivePreviewRefresh({ serverURL }: { serverURL: string }) {
  const router = useRouter()

  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />
}
