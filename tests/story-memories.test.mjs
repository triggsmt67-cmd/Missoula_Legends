import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadSource } from './load-source.mjs'

const valid = { storySlug: '93-stop-and-go', displayName: 'A former customer', year: '1980s', email: 'private@example.com', memory: 'Our family stopped here after visiting our grandparents.', permission: true, anonymous: false }

function setup({ fail = false, configured = true, publishedSlug } = {}) {
  const writes = []
  const route = loadSource('src/app/api/story-memories/route.ts', {
    payload: { getPayload: async () => ({ create: async args => { if (fail) throw new Error('storage unavailable'); writes.push(args); return { id: 7 } } }) },
    '@/lib/runtime-config': { isPayloadConfigured: () => configured },
    '@/lib/lost-missoula-stories': { isPublishedLostStory: async slug => slug === valid.storySlug || slug === publishedSlug },
  }, { process: { env: {} }, console: { error() {} } })
  function request(data = valid, origin = 'https://www.missoulalegends.com') {
    return new Request('https://www.missoulalegends.com/api/story-memories', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(data) })
  }
  return { route, request, writes }
}

test('new memories are stored pending and client moderation/private overrides are ignored', async () => {
  const { route, request, writes } = setup()
  const response = await route.POST(request({ ...valid, status: 'approved', approvedMemory: 'injected', reviewedAt: 'yesterday', moderatorNotes: 'injected', id: 99 }))
  assert.equal(response.status, 201)
  assert.deepEqual(await response.json(), { ok: true })
  assert.equal(writes[0].data.status, 'pending')
  assert.equal(writes[0].data.storySlug, valid.storySlug)
  assert.equal(writes[0].data.email, valid.email)
  assert.equal(writes[0].data.approvedMemory, undefined)
  assert.equal(writes[0].data.moderatorNotes, undefined)
})

test('a newly published CMS story accepts pending memories and an unpublished story does not', async () => {
  const storySlug = 'a-new-lost-business'
  const published = setup({ publishedSlug: storySlug })
  assert.equal((await published.route.POST(published.request({ ...valid, storySlug }))).status, 201)
  assert.equal(published.writes[0].data.storySlug, storySlug)
  assert.equal(published.writes[0].data.status, 'pending')

  const unpublished = setup()
  assert.equal((await unpublished.route.POST(unpublished.request({ ...valid, storySlug }))).status, 400)
  assert.equal(unpublished.writes.length, 0)
})

test('cross-origin submissions, missing consent and unknown stories cannot write', async () => {
  const { route, request, writes } = setup()
  assert.equal((await route.POST(request(valid, 'https://elsewhere.example'))).status, 403)
  for (const data of [{ ...valid, permission: false }, { ...valid, storySlug: 'unknown' }, { ...valid, memory: 'tiny' }, { ...valid, email: 'bad email' }]) {
    assert.equal((await route.POST(request(data))).status, 400)
  }
  assert.equal(writes.length, 0)
})

test('same-origin checks use the requested host when Next normalizes the URL', async () => {
  const { route, writes } = setup()
  const request = (origin) => new Request('http://localhost:3019/api/story-memories', {
    method: 'POST',
    headers: { origin, host: '127.0.0.1:3019', 'x-forwarded-host': 'elsewhere.example', 'content-type': 'application/json' },
    body: JSON.stringify(valid),
  })

  assert.equal((await route.POST(request('http://elsewhere.example'))).status, 403)
  assert.equal((await route.POST(request('https://127.0.0.1:3019'))).status, 403)
  assert.equal((await route.POST(request('http://127.0.0.1:3019'))).status, 201)
  assert.equal(writes.length, 1)
})

test('storage failures and unconfigured previews never acknowledge success', async () => {
  for (const options of [{ fail: true }, { configured: false }]) {
    const { route, request } = setup(options)
    const response = await route.POST(request())
    assert.equal(response.status, 503)
    assert.notEqual((await response.json()).ok, true)
  }
})

test('anonymous preference is honored and rate limiting rejects repeated writes', async () => {
  const { route, request, writes } = setup()
  await route.POST(request({ ...valid, anonymous: true, displayName: 'Private name' }))
  assert.equal(writes[0].data.displayName, 'Private name')
  assert.equal(writes[0].data.anonymous, true)
  const { publicMemories } = loadSource('src/lib/story-memories.ts')
  assert.equal(publicMemories([{ ...writes[0].data, status: 'approved', id: 7 }], valid.storySlug)[0].displayName, 'Anonymous')
  for (let i = 0; i < 4; i++) assert.equal((await route.POST(request())).status, 201)
  const limited = await route.POST(request())
  assert.equal(limited.status, 429)
  assert.ok(limited.headers.get('Retry-After'))
  assert.equal(writes.length, 5)
})

test('oversized and malformed requests are rejected before storage', async () => {
  const { route, request, writes } = setup()
  assert.equal((await route.POST(request({ ...valid, memory: 'x'.repeat(25000) }))).status, 413)
  const malformed = new Request('https://www.missoulalegends.com/api/story-memories', { method: 'POST', headers: { origin: 'https://www.missoulalegends.com', 'content-type': 'application/json' }, body: '{broken' })
  assert.equal((await route.POST(malformed)).status, 400)
  assert.equal(writes.length, 0)
})

test('public memory projection excludes pending, rejected, unrelated and unconsented records and private fields', () => {
  const { publicMemories } = loadSource('src/lib/story-memories.ts')
  const approved = { ...valid, id: 1, status: 'approved', approvedMemory: 'Reviewed words', moderatorNotes: 'private', anonymous: true }
  const result = publicMemories([approved, { ...approved, status: 'pending' }, { ...approved, status: 'rejected' }, { ...approved, permission: false }, { ...approved, storySlug: 'tower-pizza' }], '93-stop-and-go')
  assert.deepEqual(result, [{ id: '1', displayName: 'Anonymous', year: valid.year, memory: 'Reviewed words' }])
  assert.equal(JSON.stringify(result).includes('private'), false)
})

test('CMS memory records require authentication and original text and consent cannot be edited', () => {
  const { StoryMemories } = loadSource('src/collections/StoryMemories.ts', { '../data/lost-missoula': loadSource('src/data/lost-missoula.ts') })
  for (const action of ['read', 'create', 'update', 'delete']) {
    assert.equal(StoryMemories.access[action]({ req: { user: null } }), false)
    assert.equal(StoryMemories.access[action]({ req: { user: { id: 1 } } }), true)
  }
  for (const name of ['storySlug', 'memory', 'permission']) assert.equal(StoryMemories.fields.find(field => field.name === name).access.update(), false)
  const hook = StoryMemories.hooks.beforeChange[0]
  assert.throws(() => hook({ data: { status: 'approved', permission: false } }), /permission/)
  assert.ok(hook({ data: { status: 'approved' }, originalDoc: { permission: true, status: 'pending' } }).reviewedAt)
})


test('name and valid email are mandatory even when publishing anonymously', async () => {
  for (const anonymous of [true, false]) {
    const { route, request, writes } = setup()
    for (const fields of [{ displayName: '' }, { displayName: '   ' }, { email: '' }, { email: '   ' }, { email: 'not-an-email' }]) {
      const response = await route.POST(request({ ...valid, anonymous, ...fields }))
      assert.equal(response.status, 400)
    }
    assert.equal(writes.length, 0)
  }
})

test('explicit honeypot and legacy website traps reject bots before any write', async () => {
  const { route, request, writes } = setup()
  for (const fields of [{ honeypot: 'https://spam.example' }, { website: 'https://spam.example' }, { honeypot: ' ' }]) assert.equal((await route.POST(request({ ...valid, ...fields }))).status, 400)
  assert.equal(writes.length, 0)
  assert.equal((await route.POST(request({ ...valid, honeypot: '' }))).status, 201)
  assert.equal(writes[0].data.honeypot, undefined)
})

test('CMS requires contact details and preserves the submitted anonymous preference', () => {
  const { StoryMemories } = loadSource('src/collections/StoryMemories.ts', { '../data/lost-missoula': loadSource('src/data/lost-missoula.ts') })
  for (const name of ['displayName', 'email']) assert.equal(StoryMemories.fields.find(field => field.name === name).required, true)
  assert.equal(StoryMemories.fields.find(field => field.name === 'anonymous').access.update(), false)
})
