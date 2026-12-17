import 'server-only'
import { cache } from 'react'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import { getLostStory, isLostStorySlug, lostStories, type LostStory } from '@/data/lost-missoula'
import { isPayloadConfigured } from '@/lib/runtime-config'

type StoryRecord = Pick<LostStory, 'slug' | 'name' | 'headline' | 'deck' | 'category' | 'location'> & {
  _status?: string
  author?: string
  publishedAt?: string
  sections?: { title?: string; body: string }[]
  sources?: LostStory['sources']
  reportingNote?: string
  heroImage?: { url?: string; alt?: string } | number
  photoCaption?: string
  photoCredit?: string
}

const published = { _status: { equals: 'published' } }
// The collection API is editor-only. These reads select the published snapshot for the website.
const publicRead = { collection: 'lost-missoula-stories', draft: false, overrideAccess: true } as const

function isPublicStory(doc: StoryRecord) {
  return doc._status === 'published' && typeof doc.slug === 'string' && isLostStorySlug(doc.slug) && !getLostStory(doc.slug)
}

function storyPhoto(doc: StoryRecord): LostStory['photo'] {
  const image = doc.heroImage
  if (typeof image !== 'object' || !image?.url) return undefined
  return { src: image.url, alt: image.alt || doc.name, caption: doc.photoCaption, credit: doc.photoCredit }
}

const bySlug = (slug: string): Where => ({ and: [published, { slug: { equals: slug } }] })

export async function isPublishedLostStory(slug: string): Promise<boolean> {
  if (getLostStory(slug)) return true
  if (!isLostStorySlug(slug) || !isPayloadConfigured()) return false
  const payload = await getPayload({ config })
  const result = await payload.find({
    ...publicRead, depth: 0, limit: 1, pagination: false,
    where: bySlug(slug), select: { slug: true, _status: true },
  })
  return (result.docs as unknown as StoryRecord[]).some(doc => doc.slug === slug && isPublicStory(doc))
}

export const getPublishedLostStory = cache(async (slug: string): Promise<LostStory | undefined> => {
  const pilot = getLostStory(slug)
  if (pilot || !isLostStorySlug(slug) || !isPayloadConfigured()) return pilot
  const payload = await getPayload({ config })
  const result = await payload.find({ ...publicRead, depth: 1, limit: 1, pagination: false, where: bySlug(slug) })
  const doc = (result.docs as unknown as StoryRecord[]).find(record => record.slug === slug && isPublicStory(record))
  if (!doc) return undefined
  return toStory(doc)
})

function toStory(doc: StoryRecord): LostStory {
  return {
    slug: doc.slug, name: doc.name, headline: doc.headline, deck: doc.deck,
    category: doc.category, location: doc.location, author: doc.author, publishedAt: doc.publishedAt,
    photo: storyPhoto(doc),
    sections: (doc.sections || []).map(({ title, body }) => ({
      title, paragraphs: body.split(/\r?\n[ \t]*\r?\n/).map(paragraph => paragraph.trim()).filter(Boolean),
    })),
    sources: doc.sources || [], reportingNote: doc.reportingNote || '',
  }
}

// Only a logged-in editor can read the latest draft; public queries never use this path.
export async function getDraftLostStory(slug: string): Promise<LostStory | undefined> {
  if (!isLostStorySlug(slug) || getLostStory(slug) || !isPayloadConfigured()) return undefined
  const { getAuthenticatedPayloadUser } = await import('@/lib/payload-auth')
  const { payload, user } = await getAuthenticatedPayloadUser()
  if (!user) return undefined
  const result = await payload.find({
    collection: 'lost-missoula-stories', draft: true, overrideAccess: false, user,
    depth: 1, limit: 1, pagination: false, where: { slug: { equals: slug } },
  })
  const doc = (result.docs as unknown as StoryRecord[]).find(record => record.slug === slug)
  return doc ? toStory(doc) : undefined
}

export async function listPublishedLostStories() {
  if (!isPayloadConfigured()) return lostStories
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      ...publicRead, depth: 1, pagination: false, where: published, sort: ['-publishedAt', 'slug'],
      select: { slug: true, name: true, category: true, deck: true, location: true, heroImage: true, _status: true },
    })
    const stories = (result.docs as unknown as StoryRecord[]).filter(isPublicStory)
      .map(doc => ({ slug: doc.slug, name: doc.name, category: doc.category, deck: doc.deck, location: doc.location, photo: storyPhoto(doc) }))
    return [...lostStories, ...stories]
  } catch {
    console.error('Unable to load Lost Missoula stories from Payload.')
    return lostStories
  }
}
