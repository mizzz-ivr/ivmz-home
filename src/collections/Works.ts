import type { CollectionConfig } from 'payload'

import {
  contentMutationAccess,
  contentVersionAccess,
  publishedOrAuthenticated,
} from '@/content/access'
import { createSlugField, validateOptionalHttpUrl } from '@/content/fields'
import { setPublishedAtOnPublish } from '@/content/hooks'
import { resolveLivePreviewBaseURL } from '@/security/payload-origins'

export const Works: CollectionConfig = {
  slug: 'works',
  admin: {
    defaultColumns: ['title', 'projectStatus', 'publishedAt', 'updatedAt'],
    group: 'Content',
    livePreview: {
      url: ({ data, req }) =>
        data?.slug
          ? `${resolveLivePreviewBaseURL(req?.headers)}/works/${encodeURIComponent(String(data.slug))}`
          : null,
    },
    useAsTitle: 'title',
  },
  access: {
    create: contentMutationAccess,
    delete: contentMutationAccess,
    read: publishedOrAuthenticated,
    readVersions: contentVersionAccess,
    update: contentMutationAccess,
  },
  hooks: {
    beforeChange: [setPublishedAtOnPublish],
  },
  versions: {
    drafts: true,
  },
  fields: [
    {
      // Not stored: a helper that fills the GitHub URL (and empty title / summary / stack) from the
      // owner's public repositories. Rendered outside the groups so the custom Field is honoured.
      name: 'githubRepoPicker',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/GithubRepoPicker#GithubRepoPicker',
        },
      },
    },
    {
      type: 'group',
      label: 'Identity',
      fields: [
        {
          name: 'title',
          type: 'text',
          index: true,
          maxLength: 160,
          required: true,
        },
        createSlugField(),
        {
          name: 'summary',
          type: 'textarea',
          maxLength: 500,
          required: true,
        },
        {
          name: 'role',
          type: 'text',
          maxLength: 240,
          required: true,
        },
        {
          name: 'projectStatus',
          type: 'select',
          defaultValue: 'active',
          index: true,
          options: [
            { label: 'Active', value: 'active' },
            { label: 'Maintained', value: 'maintained' },
            { label: 'Completed', value: 'completed' },
            { label: 'Archived', value: 'archived' },
          ],
          required: true,
        },
      ],
    },
    {
      type: 'group',
      label: 'Technology & links',
      fields: [
        {
          name: 'stack',
          type: 'text',
          hasMany: true,
          maxRows: 24,
          minRows: 1,
          required: true,
        },
        {
          name: 'githubUrl',
          type: 'text',
          label: 'GitHub URL',
          validate: validateOptionalHttpUrl,
        },
        {
          name: 'liveUrl',
          type: 'text',
          label: 'Live URL',
          validate: validateOptionalHttpUrl,
        },
      ],
    },
    {
      type: 'group',
      label: 'Case study',
      fields: [
        {
          name: 'gallery',
          type: 'upload',
          relationTo: 'media',
          hasMany: true,
          maxDepth: 0,
          maxRows: 12,
        },
        {
          name: 'highlights',
          type: 'text',
          hasMany: true,
          maxLength: 500,
          maxRows: 12,
        },
        {
          name: 'caseStudy',
          type: 'textarea',
          label: 'Case study',
          maxLength: 10_000,
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        position: 'sidebar',
      },
    },
  ],
}
