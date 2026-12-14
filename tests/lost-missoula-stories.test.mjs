import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadSource } from './load-source.mjs'

const published = {
  slug: 'the-new-business', _status: 'published', name: 'The New Business', headline: 'Its history',
  deck: 'A short introduction.', category: 'Shops', location: 'Higgins Avenue', author: 'Trevor Riggs',
  sections: [{ title: 'The shop', body: 'First paragraph.\r\n\r\nSecond paragraph.' }],
  sources: [{ title: 'Newspaper', url: 'https://example.test' }],
  heroImage: { url: '/api/media/file/test.jpg', alt: 'The shop exterior' },
  photoCaption: 'On Higgins', photoCredit: 'Test fixture',
}

test('only published CMS stories join the pilots and use the shared article data', async () => {
  const calls = []
  const stories = loadSource('src/lib/lost-missoula-stories.ts', {
    '@/lib/runtime-config': { isPayloadConfigured: () => true },
    payload: { getPayload: async () => ({
      find: async args => {
        calls.push(args)
        return { docs: [
          published, { ...published, slug: 'a-draft', _status: 'draft' },
          { ...published, slug: 'tower-pizza', name: 'Conflicting CMS story' },
        ] }
      },
    }) },
  })

  const list = await stories.listPublishedLostStories()
  assert.deepEqual(list.map(story => story.slug), ['93-stop-and-go', 'tower-pizza', 'bugs-bar-b-q', published.slug])
  assert.equal(list[1].name, 'Tower Pizza')
  assert.equal(await stories.getPublishedLostStory('a-draft'), undefined)
  assert.equal(await stories.isPublishedLostStory('a-draft'), false)
  assert.equal(await stories.isPublishedLostStory(published.slug), true)
  const story = await stories.getPublishedLostStory(published.slug)
  assert.deepEqual(story.sections[0].paragraphs, ['First paragraph.', 'Second paragraph.'])
  assert.equal(story.photo.credit, published.photoCredit)
  assert.deepEqual(story.sources, published.sources)
  for (const call of calls) {
    assert.equal(call.draft, false)
    assert.ok(JSON.stringify(call.where).includes('"_status":{"equals":"published"}'))
  }
})

test('editors can save drafts and publish without reassigning a story URL', () => {
  const { LostMissoulaStories } = loadSource('src/collections/LostMissoulaStories.ts', {
    payload: { APIError: Error },
  })
  const [withSlug] = LostMissoulaStories.hooks.beforeValidate
  const [withPublicationDate] = LostMissoulaStories.hooks.beforeChange
  assert.equal(LostMissoulaStories.versions.drafts, true)
  assert.equal(LostMissoulaStories.access.read({ req: { user: null } }), false)
  assert.equal(LostMissoulaStories.access.create({ req: { user: { id: 1 } } }), true)
  assert.equal(withSlug({ data: { name: 'Café on Higgins' } }).slug, 'cafe-on-higgins')
  assert.equal(withSlug({ data: { slug: 'different' }, originalDoc: { slug: 'first-url' } }).slug, 'first-url')
  assert.throws(() => withSlug({ data: { name: 'Tower Pizza' } }), /reserved/)
  assert.throws(() => withSlug({ data: { _status: 'published', name: '!!!' } }), /story URL/)
  assert.equal(withPublicationDate({ data: { _status: 'draft' } }).publishedAt, undefined)
  assert.ok(Number.isFinite(Date.parse(withPublicationDate({ data: { _status: 'published' } }).publishedAt)))
})
