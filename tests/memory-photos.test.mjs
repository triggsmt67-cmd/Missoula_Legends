import { test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { loadSource } from './load-source.mjs'

const origin = 'https://www.missoulalegends.com'
async function photoForm() {
  const form = new FormData()
  const data = await sharp({ create: { width: 2000, height: 1000, channels: 3, background: 'red' } }).png().withMetadata().toBuffer()
  form.append('photos', new Blob([data], { type: 'image/png' }), 'family.png')
  for (const [key, value] of Object.entries({ storySlug: '93-stop-and-go', memory: 'A memory with a photo from our family collection.', displayName: 'Test reader', email: 'private@example.com', permission: 'on', photoPermission: 'on', 'photoCaption-0': 'A family visit in 1985', 'photoCredit-0': 'Family collection' })) form.set(key, value)
  return form
}
function routeSetup(fail = false) {
  const writes = []
  const route = loadSource('src/app/api/story-memories/route.ts', {
    payload: { getPayload: async () => ({ create: async args => { if (fail) throw new Error('offline'); writes.push(args); return { id: 7 } } }) },
    '@/lib/runtime-config': { isPayloadConfigured: () => true },
  }, { process: { env: {} }, console: { error() {} } })
  return { route, writes, request: form => new Request(origin + '/api/story-memories', { method: 'POST', headers: { origin }, body: form }) }
}

test('multipart memories store normalized photos and consent together, always pending', async () => {
  const { route, writes, request } = routeSetup()
  const form = await photoForm(); form.set('status', 'approved')
  assert.equal((await route.POST(request(form))).status, 201)
  const saved = writes[0].data
  assert.equal(saved.status, 'pending'); assert.equal(saved.photoPermission, true)
  assert.equal(saved.photos[0].caption, 'A family visit in 1985')
  const metadata = await sharp(Buffer.from(saved.photoFiles[0], 'base64')).metadata()
  assert.equal(metadata.format, 'jpeg'); assert.equal(metadata.width, 1600); assert.equal(metadata.exif, undefined)
})

test('missing photo permission, oversized batches, invalid bytes and SVG cannot be saved', async () => {
  const { prepareMemoryPhotos } = loadSource('src/lib/memory-photos.ts')
  const noConsent = await photoForm(); noConsent.delete('photoPermission')
  await assert.rejects(prepareMemoryPhotos(noConsent), /permission/)
  const empty = await photoForm(); empty.set('photos', new Blob([], { type: 'image/png' }), 'empty.png')
  await assert.rejects(prepareMemoryPhotos(empty), /empty/)
  const tooMany = await photoForm()
  for (let i = 0; i < 3; i++) tooMany.append('photos', tooMany.get('photos'))
  await assert.rejects(prepareMemoryPhotos(tooMany), /up to 3/)
  const oversized = await photoForm(); oversized.set('photos', new Blob([new Uint8Array(3 * 1024 * 1024 + 1)], { type: 'image/png' }), 'large.png')
  await assert.rejects(prepareMemoryPhotos(oversized), /3 MB/)
  for (const type of ['image/png', 'image/svg+xml']) {
    const invalid = await photoForm(); invalid.set('photos', new Blob(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], { type }), 'fake.png')
    await assert.rejects(prepareMemoryPhotos(invalid), /valid|must be/)
  }
})

test('invalid uploads and database failures never acknowledge success or create partial memories', async () => {
  const setup = routeSetup(); const form = await photoForm(); form.delete('photoCaption-0')
  assert.equal((await setup.route.POST(setup.request(form))).status, 400); assert.equal(setup.writes.length, 0)
  const failing = routeSetup(true)
  assert.equal((await failing.route.POST(failing.request(await photoForm()))).status, 503)
})

test('photo endpoint protects pending photos, requires both permissions, and revokes access on unpublish', async () => {
  const record = { storySlug: '93-stop-and-go', status: 'pending', permission: true, photoPermission: true, photoFiles: [Buffer.from('photo').toString('base64')], photos: [{ caption: 'Caption', credit: 'Family' }] }
  let user = null
  const route = loadSource('src/app/api/story-memories/[id]/photos/[index]/route.ts', {
    payload: { getPayload: async () => ({ auth: async () => ({ user }), findByID: async () => record }) },
    '@/lib/runtime-config': { isPayloadConfigured: () => true },
  }, { process: { env: {} } })
  const get = () => route.GET(new Request(origin + '/api/story-memories/7/photos/0'), { params: Promise.resolve({ id: '7', index: '0' }) })
  assert.equal((await get()).status, 404)
  user = { id: 1 }; assert.equal((await get()).status, 200)
  user = null; record.status = 'approved'; record.photoPermission = false; assert.equal((await get()).status, 404)
  record.photoPermission = true; const allowed = await get(); assert.equal(allowed.status, 200); assert.equal(allowed.headers.get('Cache-Control'), 'private, no-store')
  record.storySlug = 'unpublished-test-story'; assert.equal((await get()).status, 404)
  record.storySlug = '93-stop-and-go'
  record.status = 'rejected'; assert.equal((await get()).status, 404)
})

test('public photo projection includes credited approved URLs and never image data', () => {
  const { publicMemories } = loadSource('src/lib/story-memories.ts')
  const record = { id: 7, storySlug: '93-stop-and-go', status: 'approved', permission: true, photoPermission: true, memory: 'A memory', photos: [{ data: 'private-bytes', caption: 'Caption', credit: 'Family' }] }
  const result = publicMemories([record], record.storySlug)
  assert.equal(result[0].photos[0].url, '/api/story-memories/7/photos/0')
  assert.equal(JSON.stringify(result).includes('private-bytes'), false)
  assert.equal(publicMemories([{ ...record, photoPermission: false }], record.storySlug)[0].photos, undefined)
})


test('CMS approval requires photo permission and original image bytes cannot be edited', () => {
  const { StoryMemories } = loadSource('src/collections/StoryMemories.ts', { '../data/lost-missoula': loadSource('src/data/lost-missoula.ts') })
  for (const name of ['photos', 'photoFiles', 'photoPermission']) assert.equal(StoryMemories.fields.find(f => f.name === name).access.update(), false)
  for (const name of ['photos', 'photoFiles']) assert.equal(StoryMemories.fields.find(f => f.name === name).access.read({ req: { user: null } }), false)
  assert.throws(() => StoryMemories.hooks.beforeChange[0]({ data: { status: 'approved' }, originalDoc: { status: 'pending', permission: true, photos: [{ caption: 'Photo' }], photoPermission: false } }), /Photo publication permission/)
})


test('multipart submissions enforce contact details and both spam traps', async () => {
  for (const [field, value] of [['email', ''], ['displayName', ''], ['honeypot', 'bot entry'], ['website', 'bot entry']]) {
    const { route, writes, request } = routeSetup()
    const form = await photoForm()
    form.set('anonymous', 'on'); form.set(field, value)
    assert.equal((await route.POST(request(form))).status, 400)
    assert.equal(writes.length, 0)
  }
  const { route, writes, request } = routeSetup()
  const form = await photoForm(); form.set('anonymous', 'on')
  assert.equal((await route.POST(request(form))).status, 201)
  assert.equal(writes[0].data.displayName, 'Test reader')
  assert.equal(writes[0].data.email, 'private@example.com')
  assert.equal(writes[0].data.anonymous, true)
})
