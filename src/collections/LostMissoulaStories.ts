import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'
import { getLostStory, isLostStorySlug } from '@/data/lost-missoula'

// URLs with published history or reader memories must never silently move.
async function canChangeStorySlug(doc: { id?: number | string; slug?: string; _status?: string } | undefined, req: PayloadRequest) {
  if (!doc?.slug) return true
  if (doc._status !== 'draft' || !doc.id || !req.user) return false
  const [versions, memories] = await Promise.all([
    req.payload.findVersions({ collection: 'lost-missoula-stories', req, overrideAccess: true,
      limit: 1, depth: 0, where: { and: [{ parent: { equals: doc.id } }, { 'version._status': { equals: 'published' } }] } }),
    req.payload.find({ collection: 'story-memories', req, overrideAccess: true,
      limit: 1, depth: 0, where: { storySlug: { equals: doc.slug } } }),
  ])
  return versions.docs.length === 0 && memories.docs.length === 0
}

export const LostMissoulaStories: CollectionConfig = {
  slug: 'lost-missoula-stories',
  labels: { singular: 'Lost Missoula story', plural: 'Lost Missoula Stories' },
  admin: {
    group: 'Community',
    useAsTitle: 'name',
    defaultColumns: ['name', 'headline', '_status', 'updatedAt'],
    description: 'Save Draft, then use Preview to review the actual website before publishing.',
    preview: (doc) => typeof doc.slug === 'string' && isLostStorySlug(doc.slug)
      ? `/lost-missoula/${doc.slug}?preview=1` : null,
  },
  versions: { drafts: true },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    // Keep the URL reserved for its reader memories. Editors can unpublish.
    delete: () => false,
  },
  hooks: {
    beforeValidate: [async ({ data, originalDoc, req }) => {
      if (!data) return data
      const input = data.slug || originalDoc?.slug || data.name
      const slug = typeof input === 'string'
        ? input.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        : undefined
      if (originalDoc?.slug && slug !== originalDoc.slug && !(await canChangeStorySlug(originalDoc, req))) {
        throw new APIError('This story URL is reserved because the story has publication history or reader memories.', 400)
      }
      if ((data._status === 'published' && !slug) || (slug && (!isLostStorySlug(slug) || getLostStory(slug)))) {
        throw new APIError('Choose a unique story URL using up to 100 letters, numbers and hyphens. Existing Lost Missoula URLs are reserved.', 400)
      }
      return { ...data, slug }
    }],
    beforeChange: [({ data, originalDoc }) => {
      if (data._status === 'published' && !data.publishedAt) {
        data.publishedAt = originalDoc?.publishedAt || new Date().toISOString()
      }
      return data
    }],
  },
  fields: [
    { name: 'name', label: 'Business name', type: 'text', required: true },
    { name: 'headline', type: 'text', required: true },
    { name: 'deck', label: 'Short introduction', type: 'textarea', required: true },
    { name: 'location', type: 'text', required: true },
    { name: 'category', type: 'text', required: true },
    {
      name: 'slug', label: 'Story URL', type: 'text', unique: true,
      admin: { position: 'sidebar', description: 'Use a short lowercase hyphenated slug. Editable before first publication if no memories are attached.' },
      access: { update: ({ doc, req }) => canChangeStorySlug(doc, req) },
    },
    { name: 'author', label: 'Byline', type: 'text', defaultValue: 'Trevor Riggs', required: true, admin: { position: 'sidebar' } },
    { name: 'publishedAt', label: 'Publication date', type: 'date', admin: { position: 'sidebar', description: 'Defaults to the date of first publication.' } },
    {
      name: 'heroImage', label: 'Story photo', type: 'upload', relationTo: 'media',
      admin: { description: 'Optional. Choose an image cleared for public use and set its alt text in Media.' },
    },
    { name: 'photoCaption', type: 'text' },
    { name: 'photoCredit', type: 'text' },
    {
      name: 'sections', label: 'Story sections', type: 'array', required: true, minRows: 1,
      fields: [
        { name: 'title', label: 'Section heading', type: 'text' },
        { name: 'body', type: 'textarea', required: true, admin: { description: 'Leave a blank line between paragraphs.' } },
      ],
    },
    { name: 'sourcePaste', type: 'ui', admin: { components: { Field: '/components/admin/LostMissoulaSourcePaste#LostMissoulaSourcePaste' } } },
    {
      name: 'sources', type: 'array',
      fields: [
        { name: 'title', label: 'Source title', type: 'text', required: true },
        {
          name: 'url', label: 'Source link', type: 'text', required: true,
          validate: (value: string | null | undefined) => {
            try {
              if (value && ['http:', 'https:'].includes(new URL(value).protocol)) return true
            } catch {}
            return 'Enter a complete HTTP or HTTPS link.'
          },
        },
      ],
    },
    { name: 'reportingNote', label: 'Reporting notes', type: 'textarea' },
  ],
}
