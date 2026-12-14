import Link from 'next/link'
import { CATEGORY_LABELS } from '@/lib/directory-categories'
import { NEIGHBORHOOD_LABELS } from '@/lib/neighborhoods'
import { decodeUrl } from '@/lib/schema-utils'
import { ListingPostcard } from './ListingPostcard'
import styles from './ListingHero.module.css'

// This order is editorial. Payload can return these records in any order.
export const POSTCARD_SLUGS = [
  'big-dipper-ice-cream',
  'rockin-rudy-s',
  'bitterroot-welding',
  'le-petit-bakehouse',
  'blackfoot-river-outfitters',
  'the-wilma',
]

type ExampleListing = {
  slug: string
  businessName: string
  category: string
  neighborhood?: string
  featuredImage?: { url?: string }
}

function Postmark() {
  return (
    <svg className={styles.stamp} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id="stamp-top" d="M18 60A42 42 0 0 1 102 60" />
        <path id="stamp-bottom" d="M10 60A50 50 0 0 0 110 60" />
        <filter id="stamp-ink">
          <feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="3" result="noise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <circle cx="60" cy="60" r="57" fill="#f0deba" />
      <g filter="url(#stamp-ink)">
        <g stroke="currentColor" fill="none">
          <circle cx="60" cy="60" r="54" strokeWidth="1.8" />
          <circle cx="60" cy="60" r="51.5" strokeWidth=".6" />
          <circle cx="60" cy="60" r="37.5" strokeWidth=".9" />
          <circle cx="60" cy="60" r="34.5" strokeWidth=".8" strokeDasharray="1 2" />
          <path
            d="M28 67 43 47l6 6 13-19 11 16 6-4 13 19M34 69l10-15 5 4 13-24-2 17-10 17m11-18 6 9 6-9 8 14M28 71q14 3 30 0t32-1M36 75q10 2 23 0t23-1M46 80h28m-19 4h10"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M62 34 73 50 66 46 62 48Zm-19 13 6 6-3 3Z" fill="currentColor" />
        </g>
        <text>
          <textPath href="#stamp-top" startOffset="50%" textAnchor="middle">
            MISSOULA
          </textPath>
        </text>
        <text>
          <textPath href="#stamp-bottom" startOffset="50%" textAnchor="middle">
            MONTANA
          </textPath>
        </text>
        <path
          fill="currentColor"
          d="m15 54 1.6 4.5L21 60l-4.4 1.5L15 66l-1.5-4.5L9 60l4.5-1.5zm90 0 1.6 4.5L111 60l-4.4 1.5L105 66l-1.5-4.5L99 60l4.5-1.5z"
        />
      </g>
    </svg>
  )
}

export function ListingHero({ listings }: { listings: ExampleListing[] }) {
  // Send just the four public fields needed for each postcard to the browser.
  const cards = POSTCARD_SLUGS.flatMap((slug) => {
    const listing = listings.find((item) => item.slug === slug)
    const photo = decodeUrl(listing?.featuredImage?.url)
    if (!listing?.businessName || !photo) return []

    const location = listing.neighborhood && NEIGHBORHOOD_LABELS[listing.neighborhood]
    const category = CATEGORY_LABELS[listing.category]
    const caption = [location, category].filter(Boolean).join(' · ')
    return [{ slug, businessName: listing.businessName, photo, caption }]
  })

  return (
    <section className={styles.mapSurface} aria-labelledby="listing-heading">
      <div className={styles.lead}>
        <div className={styles.intro}>
          <div className={styles.eyebrow}>
            <svg
              viewBox="0 0 40 40"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            >
              <circle cx="20" cy="20" r="13.5" />
              <path
                d="M20 0 23.6 16.4 40 20 23.6 23.6 20 40 16.4 23.6 0 20 16.4 16.4Z"
                strokeWidth=".7"
              />
              <path
                d="M20 0v20l-3.6-3.6ZM40 20H20l3.6-3.6ZM20 40V20l3.6 3.6ZM0 20h20l-3.6 3.6Z"
                fill="currentColor"
                stroke="none"
              />
              <path d="m8 8 5 5M32 8l-5 5M8 32l5-5m19 5-5-5" strokeWidth="1" />
            </svg>
            Local business directory
          </div>
          <h1 id="listing-heading">
            <span>Put your business</span>{' '}
            <span>
              on <em>Missoula’s map.</em>
            </span>
          </h1>
          <p>
            Give your neighbors a page they can pass along. We’ll write your free listing with your
            hours, photos and contact details. You approve it before it goes live.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/claim#claim">
              List my business for free
              <svg viewBox="0 0 24 24" aria-hidden="true" width="21">
                <path
                  d="M2 12h19m-7-7 7 7-7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <Link className={styles.secondary} href="/directory">
              <span>Browse the directory</span>
              <span>Find a business</span>
            </Link>
          </div>
          <div className={styles.assurance}>
            <svg
              viewBox="0 0 20 20"
              width="17"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <circle cx="10" cy="10" r="8.5" />
              <path d="m6 10 2.8 2.7 5.5-5.6" />
            </svg>
            No website or credit card needed.
          </div>
        </div>
        <ListingPostcard cards={cards}>
          <Postmark />
        </ListingPostcard>
      </div>
    </section>
  )
}
