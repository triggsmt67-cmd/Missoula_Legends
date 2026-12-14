import type { CollectionConfig } from 'payload'

const moderator = ({ req: { user } }: { req: { user?: unknown } }) => Boolean(user)

export const StoryMemories: CollectionConfig = {
  slug: 'story-memories',
  labels: { singular: 'Story memory', plural: 'Story memories' },
  admin: {
    group: 'Community',
    useAsTitle: 'displayName',
    defaultColumns: ['storySlug', 'displayName', 'status', 'createdAt'],
    description: 'New memories are pending. Review permission, names and private details before approving. Confirm substantive edits with the contributor.',
  },
  access: { read: moderator, create: moderator, update: moderator, delete: moderator },
  hooks: {
    beforeChange: [({ data, originalDoc }) => {
      if (data.status === 'approved' && !(data.permission ?? originalDoc?.permission)) {
        throw new Error('Publication permission is required before approval.')
      }
      if (data.status === 'approved' && (data.photos ?? originalDoc?.photos)?.length && !(data.photoPermission ?? originalDoc?.photoPermission)) throw new Error('Photo publication permission is required before approval.')
      if (data.status === 'approved' && originalDoc?.status !== 'approved') data.reviewedAt = new Date().toISOString()
      return data
    }],
    afterChange: [async ({ doc }) => {
      const { revalidatePath } = await import('next/cache')
      revalidatePath(`/lost-missoula/${doc.storySlug}`)
      return doc
    }],
    afterDelete: [async ({ doc }) => {
      const { revalidatePath } = await import('next/cache')
      revalidatePath(`/lost-missoula/${doc.storySlug}`)
      return doc
    }],
  },
  fields: [
    { name: 'storySlug', label: 'Story URL slug', type: 'text', required: true, index: true, access: { update: () => false } },
    { name: 'status', type: 'select', required: true, defaultValue: 'pending', index: true, options: [
      { label: 'Pending review', value: 'pending' }, { label: 'Approved', value: 'approved' },
      { label: 'Needs clarification', value: 'clarification' }, { label: 'Rejected / unpublished', value: 'rejected' }, { label: 'Spam', value: 'spam' },
    ], admin: { position: 'sidebar' } },
    { name: 'memory', label: 'Original submission', type: 'textarea', required: true, maxLength: 5000, access: { update: () => false }, admin: { readOnly: true } },
    { name: 'approvedMemory', label: 'Reviewed version (optional)', type: 'textarea', maxLength: 5000, admin: { description: 'Blank publishes the original. Seek contributor agreement before substantive changes.' } },
    { name: 'displayName', label: 'Submitted first name / nickname', type: 'text', required: true, maxLength: 80, admin: { description: 'Required for review. Public output shows Anonymous when the contributor selected it.' } },
    { name: 'anonymous', type: 'checkbox', defaultValue: false, access: { update: () => false }, admin: { readOnly: true, description: 'Contributor’s publication preference. Do not reveal an anonymous contributor’s submitted name.' } },
    { name: 'year', label: 'Approximate year / period', type: 'text', maxLength: 80 },
    { name: 'email', label: 'Private follow-up email', type: 'email', required: true, admin: { description: 'Never included in the public memory.' } },
    { name: 'permission', label: 'Permission to publish submitted text', type: 'checkbox', required: true, access: { update: () => false }, admin: { readOnly: true } },
    { name: 'photos', type: 'json', access: { read: moderator, update: () => false }, admin: { hidden: true } },
    { name: 'photoFiles', type: 'json', access: { read: moderator, update: () => false }, admin: { hidden: true } },
    { name: 'photoPermission', label: 'Permission to publish submitted photos', type: 'checkbox', access: { update: () => false }, admin: { readOnly: true } },
    { name: 'photoReview', type: 'ui', admin: { components: { Field: '/components/admin/MemoryPhotoReview#MemoryPhotoReview' } } },
    { name: 'reviewedAt', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'moderatorNotes', type: 'textarea', admin: { description: 'Private review notes. Never displayed publicly.' } },
  ],
}
