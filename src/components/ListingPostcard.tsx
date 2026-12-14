'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { postcardForVisit } from '@/lib/postcard-rotation'
import { SafeImage } from './SafeImage'
import styles from './ListingHero.module.css'

type Postcard = { slug: string; businessName: string; photo: string; caption: string }

export function ListingPostcard({ cards, children }: { cards: Postcard[]; children: ReactNode }) {
  // The first eligible card is the server-rendered and no-JavaScript fallback.
  const [slug, setSlug] = useState<string | null>(null)
  useEffect(() => {
    function selectForVisit() {
      setSlug(
        postcardForVisit(
          cards.map((card) => card.slug),
          window,
        ),
      )
    }
    selectForVisit()
    window.addEventListener('pageshow', selectForVisit)
    return () => window.removeEventListener('pageshow', selectForVisit)
  }, [cards])

  const example = cards.find((card) => card.slug === slug) ?? cards[0]

  return (
    <div className={styles.example}>
      <Link
        className={styles.photo}
        href={example ? `/directory/${example.slug}` : '/directory'}
        aria-label={
          example
            ? `View listing for ${example.businessName}`
            : 'Explore the Missoula business directory'
        }
      >
        <figure>
          <div className={styles.print}>
            <div className={styles.frame}>
              <SafeImage
                key={example?.slug}
                src={example?.photo}
                fallbackSrc="/media/missoula-hero-twilight.webp"
                alt=""
                fill
                sizes="(max-width: 440px) 75vw, (max-width: 740px) 350px, (max-width: 1280px) 35vw, 440px"
                loading="eager"
                fetchPriority="high"
                className="object-cover object-[center_46%]"
              />
            </div>
            {children}
          </div>
          <figcaption>
            <div>
              <span className={styles.meta}>{example?.caption || 'Missoula · Montana'}</span>
              <b>{example?.businessName || 'Local businesses'}</b>
            </div>
            <span className={styles.captionLink}>
              {example ? 'View listing' : 'Directory'}
              <svg viewBox="0 0 24 24" width="16" aria-hidden="true">
                <path
                  d="M5 19 19 5M6 5h13v13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </figcaption>
        </figure>
        <span className={styles.pin} aria-hidden="true" />
      </Link>
    </div>
  )
}
