import { isLostStorySlug } from '@/data/lost-missoula'
import { isPublishedLostStory } from '@/lib/lost-missoula-stories'
import { loadMemoryThread } from '@/lib/memory-thread'
import { prepareMemoryPhotos, MEMORY_PHOTO_BYTES } from '@/lib/memory-photos'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { checkRateLimit, getClientIp } from '@/lib/request-security'
import { validateMemory } from '@/lib/story-memories'
import { isPayloadConfigured } from '@/lib/runtime-config'

export async function POST(request: Request) {
  const requestUrl = new URL(request.url)
  // Next can normalize the URL hostname to localhost even when the browser used 127.0.0.1.
  const host = request.headers.get('host') ?? requestUrl.host
  if (request.headers.get('origin') !== `${requestUrl.protocol}//${host}`) {
    return NextResponse.json({ error: 'Please submit from the story page.' }, { status: 403 })
  }
  const rate = checkRateLimit(`story-memory:${getClientIp(request)}`, 5, 15 * 60 * 1000)
  if (!rate.allowed) return NextResponse.json({ error: 'Too many attempts. Please try again in a few minutes.' }, { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } })
  const contentType = request.headers.get('content-type') || ''
  const multipart = contentType.includes('multipart/form-data')
  if (!multipart && !contentType.includes('application/json')) return NextResponse.json({ error: 'Please submit using the story form.' }, { status: 415 })
  try {
    const reader = request.body?.getReader()
    if (!reader) return NextResponse.json({ error: 'Your memory is missing.' }, { status: 400 })
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > (multipart ? MEMORY_PHOTO_BYTES + 64000 : 24000)) {
        await reader.cancel()
        return NextResponse.json({ error: 'Your submission is too long.' }, { status: 413 })
      }
      chunks.push(value)
    }
    const raw = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { raw.set(chunk, offset); offset += chunk.byteLength }
    let form: FormData | undefined
    let input: Record<string, unknown>
    try {
      if (multipart) {
        form = await new Request(request.url, { method: 'POST', headers: { 'content-type': contentType }, body: raw }).formData()
        input = Object.fromEntries([...form.entries()].filter(([, value]) => typeof value === 'string'))
        input.anonymous = form.get('anonymous') === 'on'
        input.permission = form.get('permission') === 'on'
      } else input = JSON.parse(new TextDecoder().decode(raw))
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid body')
    } catch {
      return NextResponse.json({ error: 'Please check your submission and try again.' }, { status: 400 })
    }
    if (input.honeypot || input.website) return NextResponse.json({ error: 'Unable to accept this submission.' }, { status: 400 })
    const result = validateMemory(input)
    if (result.error || !result.data) return NextResponse.json({ error: result.error }, { status: 400 })
    if (process.env.LOST_MISSOULA_PREVIEW === '1' || !isPayloadConfigured()) {
      return NextResponse.json({ error: 'Submissions are turned off in this preview. Your memory has not been sent.' }, { status: 503 })
    }
    if (!await isPublishedLostStory(result.data.storySlug)) {
      return NextResponse.json({ error: 'Please choose a published story from Lost Missoula.' }, { status: 400 })
    }
    let photos
    try { photos = form ? await prepareMemoryPhotos(form) : [] }
    catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Please check the photos.' }, { status: 400 }) }
    const payload = await getPayload({ config })
    // Only validated, explicitly permitted fields cross this private write boundary.
    const saved = await payload.create({ collection: 'story-memories', overrideAccess: true, data: { ...result.data, ...(photos.length ? { photos: photos.map(({ caption, credit }) => ({ caption, credit })), photoFiles: photos.map(photo => photo.data), photoPermission: true } : {}) } })
    if (!saved?.id) throw new Error('Memory was not stored')
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch {
    console.error('Unable to store a Lost Missoula contribution.')
    return NextResponse.json({ error: 'We couldn’t save your memory. Please try again. Your text is still in the form.' }, { status: 503 })
  }
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const slug = query.get('storySlug') || ''
  const pageText = query.get('page') || '1'
  const headers = { 'Cache-Control': 'private, no-store' }
  if (!isLostStorySlug(slug) || !/^[1-9]\d{0,3}$/.test(pageText)) return NextResponse.json({ error: 'Please choose a valid story and page.' }, { status: 400, headers })
  try {
    if (!await isPublishedLostStory(slug)) return NextResponse.json({ error: 'Please choose a valid story and page.' }, { status: 400, headers })
    const result = await loadMemoryThread(slug, Number(pageText))
    if (!result.unavailable) return NextResponse.json(result, { headers })
  } catch {
    console.error('Unable to verify the Lost Missoula story for reader memories.')
  }
  return NextResponse.json({ error: 'Reader memories are temporarily unavailable.' }, { status: 503, headers })
}
