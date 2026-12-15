import { describe, expect, it } from 'vitest'

import { createDraftSlugWhere, createPublishedSlugWhere } from '@/lib/payload-detail-query'

describe('published detail query contract', () => {
  it('matches the requested slug exactly and keeps published status mandatory', () => {
    expect(createPublishedSlugWhere('Exact-Slug')).toEqual({
      and: [{ slug: { equals: 'Exact-Slug' } }, { _status: { equals: 'published' } }],
    })
  })

  it('draft lookup matches the slug without forcing published status', () => {
    expect(createDraftSlugWhere('Draft-Slug')).toEqual({ slug: { equals: 'Draft-Slug' } })
  })
})
