import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadSource } from './load-source.mjs'

function setup(result) {
  const messages = []
  const route = loadSource(
    'src/app/api/claim/route.ts',
    {
      resend: {
        Resend: class {
          emails = {
            send: async (message) => {
              messages.push(message)
              return result
            },
          }
        },
      },
    },
    { process: { env: { RESEND_API_KEY: 'synthetic-test-key' } }, console: { error() {}, warn() {} } },
  )
  function request(fields = {}) {
    const data = new FormData()
    for (const [name, value] of Object.entries({
      bizname: 'Test shop',
      yourname: 'Test owner',
      contact: 'owner@example.com',
      ...fields,
    }))
      data.set(name, value)
    return new Request('https://www.missoulalegends.com/api/claim', { method: 'POST', body: data })
  }
  return { route, request, messages }
}

test('provider rejection returns failure instead of acknowledging a lost claim', async () => {
  const { route, request } = setup({ data: null, error: { message: 'Provider rejected send' } })
  const response = await route.POST(request())
  assert.equal(response.status, 503)
  assert.notEqual((await response.json()).ok, true)
})

test('an empty provider response is not treated as delivery acceptance', async () => {
  const { route, request } = setup({ data: null, error: null })
  assert.equal((await route.POST(request())).status, 503)
})

test('accepted claims and honeypot handling retain their legitimate behavior', async () => {
  const { route, request, messages } = setup({ data: { id: 'test-mail-id' }, error: null })
  const accepted = await route.POST(request())
  assert.equal(accepted.status, 200)
  assert.equal((await accepted.json()).ok, true)
  await route.POST(request({ honeypot: 'bot' }))
  assert.equal(messages.length, 1)
  assert.match(messages[0].text, /Business type: Not specified/)
})

test('businesses can describe their work freely, including requests from the older trade form', async () => {
  const { route, request, messages } = setup({ data: { id: 'test-mail-id' }, error: null })
  const accepted = await route.POST(
    request({
      businessType: 'Mobile flower shop',
      notes: 'We work by appointment.',
      trade: 'Ignored when a business type is given',
    }),
  )
  assert.equal(accepted.status, 200)
  assert.match(messages[0].text, /Business type: Mobile flower shop\nNotes: We work by appointment\./)
  assert.doesNotMatch(messages[0].text, /Ignored when/)
  assert.equal(messages[0].replyTo, 'owner@example.com')
  await route.POST(request({ trade: 'Welding', contact: '(406) 555-0112' }))
  assert.match(messages[1].text, /Business type: Welding/)
  assert.equal(messages[1].replyTo, undefined)
})

test('an incomplete request never reaches the mail provider', async () => {
  const { route, request, messages } = setup({ data: { id: 'test-mail-id' }, error: null })
  for (const field of ['bizname', 'yourname', 'contact']) {
    const result = await route.POST(request({ [field]: '   ' }))
    assert.equal(result.status, 400)
  }
  assert.equal(messages.length, 0)
})
