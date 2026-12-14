import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadSource } from './load-source.mjs'

const slug = '93-stop-and-go'
const records = Array.from({ length: 23 }, (_, index) => ({ id: index + 1, storySlug: slug, status: 'approved', permission: true, displayName: `Reader ${index + 1}`, memory: `A reader memory ${index + 1}`, createdAt: new Date(Date.UTC(2026, 11, index + 1)).toISOString(), email: 'private@example.com', photoFiles: ['private-image-data'], moderatorNotes: 'Private notes' }))

function setup(options = {}) {
  const queries = []
  const mocks = {
    payload: { getPayload: async () => ({ find: async args => {
      queries.push(args)
      if (options.fail) throw new Error('offline')
      const start = (args.page - 1) * args.limit
      return { docs: records.slice(start, start + args.limit), totalDocs: 23, nextPage: args.page === 1 ? 2 : null }
    } }) },
    '@/lib/runtime-config': { isPayloadConfigured: () => options.configured !== false },
    '@/lib/lost-missoula-stories': { isPublishedLostStory: async storySlug => storySlug === slug },
  }
  const globals = { process: { env: {} } }
  return { loader: loadSource('src/lib/memory-thread.ts', mocks, globals), route: loadSource('src/app/api/story-memories/route.ts', mocks, globals), queries }
}

test('reader thread pages preserve chronological order and exclude private storage from selection and response', async () => {
  const { loader, queries } = setup()
  const first = await loader.loadMemoryThread(slug, 1)
  const second = await loader.loadMemoryThread(slug, 2)
  assert.equal(first.nextPage, 2); assert.equal(first.totalDocs, 23)
  assert.deepEqual([...first.memories, ...second.memories].map(m => m.id), records.map(m => String(m.id)))
  assert.equal(second.nextPage, null)
  assert.deepEqual(queries[0].sort, ['createdAt', 'id'])
  assert.equal(queries[0].limit, 20)
  for (const key of ['photoFiles', 'email', 'moderatorNotes']) assert.equal(queries[0].select[key], undefined)
  assert.deepEqual(queries[0].where.and, [{ storySlug: { equals: slug } }, { status: { equals: 'approved' } }, { permission: { equals: true } }])
  assert.equal(first.memories[0].sharedAt, records[0].createdAt)
  const json = JSON.stringify(first)
  assert.equal(/private@example|private-image-data|Private notes/.test(json), false)
})

test('public thread API accepts only known stories and bounded positive page numbers', async () => {
  const { route, queries } = setup()
  const get = query => route.GET(new Request('https://www.missoulalegends.com/api/story-memories?' + query))
  for (const query of ['storySlug=unknown', `storySlug=${slug}&page=0`, `storySlug=${slug}&page=-2`, `storySlug=${slug}&page=1.5`, `storySlug=${slug}&page=10000`]) assert.equal((await get(query)).status, 400)
  assert.equal(queries.length, 0)
  const response = await get(`storySlug=${slug}&page=2`)
  assert.equal(response.status, 200); assert.equal(response.headers.get('Cache-Control'), 'private, no-store')
  assert.deepEqual((await response.json()).memories.map(m => m.id), ['21', '22', '23'])
})

test('reader thread reports unavailable storage without pretending it is an empty conversation', async () => {
  for (const options of [{ fail: true }, { configured: false }]) {
    const { route } = setup(options)
    const response = await route.GET(new Request(`https://www.missoulalegends.com/api/story-memories?storySlug=${slug}`))
    assert.equal(response.status, 503)
    assert.equal((await response.json()).memories, undefined)
  }
})
