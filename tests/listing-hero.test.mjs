import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadSource } from './load-source.mjs'

const { ListingPostcard } = loadSource('src/components/ListingPostcard.tsx', {
  './ListingHero.module.css': {},
  './SafeImage': {
    SafeImage: ({ src, fallbackSrc }) => createElement('img', { src: src || fallbackSrc, alt: '' }),
  },
  'next/link': 'a',
})

const { ListingHero, POSTCARD_SLUGS } = loadSource('src/components/ListingHero.tsx', {
  './ListingHero.module.css': {},
  './ListingPostcard': { ListingPostcard },
  'next/link': 'a',
})
const { postcardForVisit } = loadSource('src/lib/postcard-rotation.ts')

const listing = (slug) => ({
  slug,
  businessName: slug.toUpperCase(),
  neighborhood: 'hip-strip',
  category: 'food-drink',
  featuredImage: { url: '/example.jpg' },
  contactInfo: { phone: 'private contact' },
})
const hero = (listings) => renderToStaticMarkup(createElement(ListingHero, { listings }))

test('the homepage offers signup, browsing and Big Dipper first regardless of CMS order', () => {
  const listings = POSTCARD_SLUGS.map(listing).reverse()
  const html = hero(listings)
  assert.match(html, /href="\/claim#claim"/)
  assert.match(html, /href="\/directory"/)
  assert.match(html, /href="\/directory\/big-dipper-ice-cream"/)
  assert.match(html, /Hip Strip · Food &amp; Drink/)
  assert.equal((html.match(/<figure/g) || []).length, 1)
  const cards = ListingHero({ listings }).props.children.props.children[1].props.cards
  assert.deepEqual(
    cards.map((card) => card.slug),
    POSTCARD_SLUGS,
  )
  assert.deepEqual(Object.keys(cards[0]).sort(), ['businessName', 'caption', 'photo', 'slug'])
})

test('the postcard skips absent and photo-less businesses, then falls back to the directory', () => {
  const missingPhoto = { ...listing(POSTCARD_SLUGS[0]), featuredImage: null }
  assert.match(hero([missingPhoto, listing(POSTCARD_SLUGS[1])]), /href="\/directory\/rockin-rudy-s"/)
  for (const listings of [[], [missingPhoto], [listing('outside-rotation')]]) {
    const html = hero(listings)
    assert.match(html, /missoula-hero-twilight.webp/)
    assert.doesNotMatch(html, /big-dipper-ice-cream|outside-rotation/)
    assert.match(html, /href="\/claim#claim"/)
  }
})

function memoryStore() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('six new visits rotate in order and wrap, with stable reloads and independent browsers', () => {
  const localStorage = memoryStore()
  const now = Date.UTC(2026, 11, 14)
  assert.equal(new Set(POSTCARD_SLUGS).size, 6)
  for (const expected of [...POSTCARD_SLUGS, POSTCARD_SLUGS[0]]) {
    const tab = { localStorage, sessionStorage: memoryStore() }
    assert.equal(postcardForVisit(POSTCARD_SLUGS, tab, now), expected)
    assert.equal(postcardForVisit(POSTCARD_SLUGS, tab, now), expected)
    assert.equal(postcardForVisit(POSTCARD_SLUGS, tab, now + 12000), expected)
    assert.equal(
      postcardForVisit(
        POSTCARD_SLUGS,
        { localStorage: memoryStore(), sessionStorage: memoryStore() },
        now,
      ),
      'big-dipper-ice-cream',
    )
  }
})

test('returning to the same tab after a gap advances once, even if the previous choice disappears', () => {
  const tab = { localStorage: memoryStore(), sessionStorage: memoryStore() }
  const now = Date.UTC(2026, 11, 14)
  const minute = 60 * 1000
  const visit = (minutes, cards = POSTCARD_SLUGS) => postcardForVisit(cards, tab, now + minutes * minute)
  assert.equal(visit(0), 'big-dipper-ice-cream')
  assert.equal(visit(29), 'big-dipper-ice-cream')
  assert.equal(visit(32), 'big-dipper-ice-cream')
  assert.equal(visit(62), 'rockin-rudy-s')
  assert.equal(visit(62), 'rockin-rudy-s')
  assert.equal(visit(63, POSTCARD_SLUGS.slice(2)), POSTCARD_SLUGS[2])
})

test('empty results and blocked browser storage keep a usable fallback', () => {
  const denied = {
    get sessionStorage() {
      throw Error('Storage disabled')
    },
  }
  assert.equal(postcardForVisit([], denied), null)
  assert.equal(postcardForVisit(POSTCARD_SLUGS, denied), 'big-dipper-ice-cream')
  const blocked = {
    sessionStorage: memoryStore(),
    localStorage: {
      getItem: () => null,
      setItem: () => {
        throw Error('Write blocked')
      },
    },
  }
  assert.equal(postcardForVisit(POSTCARD_SLUGS, blocked), 'big-dipper-ice-cream')
})

const { SponsorRecordCard } = loadSource('src/components/SponsorRecordCard.tsx', {
  './SponsorTrackingLink': {
    SponsorTrackingLink: ({ placement, sponsorName, ...props }) =>
      createElement('a', { ...props, 'data-placement': placement, 'data-sponsor': sponsorName }),
  },
})
const strip = (placement) =>
  renderToStaticMarkup(createElement(SponsorRecordCard, { variant: 'hero', placement }))

test('the strip honors sponsor visibility, the inquiry link, tracking, and custom copy', () => {
  assert.equal(strip(null), '')
  assert.equal(strip({ status: 'disabled' }), '')
  assert.match(strip({ status: 'available' }), /mailto:/)
  const html = strip({
    status: 'sponsored',
    sponsor: {
      name: 'Sample Company',
      monogram: 'SC',
      ctaLabel: 'Visit our shop',
      destinationUrl: 'https://example.com/',
      supportMessage: 'Local support.',
    },
  })
  assert.match(html, /data-placement="hero"/)
  assert.match(html, /data-sponsor="Sample Company"/)
  assert.match(html, /href="https:\/\/example.com\/"/)
  assert.match(html, /sponsored nofollow noopener/)
  assert.match(html, /Local support\. Sponsorship never affects editorial coverage\./)
  assert.match(html, /Visit our shop/)
  assert.doesNotMatch(html, /Benchmark/)
})
