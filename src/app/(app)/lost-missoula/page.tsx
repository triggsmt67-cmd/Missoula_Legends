import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { getLostStoryPhoto } from '@/data/lost-missoula-photos'
import { listPublishedLostStories } from '@/lib/lost-missoula-stories'
import { FeaturedImage } from '@/components/FeaturedImage'
import hero from './ScrapbookHero.module.css'

export const metadata: Metadata = {
  title: 'Lost Missoula | The Places We Still Remember',
  description: 'Read the stories of Missoula restaurants and businesses we wish we still had. Then add your own memory to the story.',
  alternates: { canonical: '/lost-missoula' },
  robots: { index: false, follow: true },
  openGraph: { title: 'Lost Missoula | Missoula Legends', description: 'The businesses may be gone. The stories aren’t.', url: '/lost-missoula' },
}

export const dynamic = 'force-dynamic'

export default async function LostMissoulaPage() {
  const stories = await listPublishedLostStories()
  return (
    <div className="min-h-screen bg-ivory-paper dark:bg-soft-black text-soft-black dark:text-ivory-paper font-sans selection:bg-warm-limestone dark:selection:bg-smoked-olive/40 transition-colors duration-300">
      <Header />
      <main>
        <section className={hero.hero} aria-labelledby="page-title">
          <div className={hero.inner}>
            <div className={hero.copy}>
              <div className={hero.masthead}><span className={hero.stamp}>Lost Missoula</span><span className={hero.edition}>A local scrapbook</span></div>
              <h1 id="page-title">You can still picture it.</h1>
              <p>Your usual order. The friends you went with. A place you wish you could walk into once more. Revisit the Missoula you remember, and add your part of the story.</p>
              <a href="#the-stories" className={hero.action}>Find an old favorite <span aria-hidden="true">↓</span></a>
            </div>
            <div className={hero.scrapbook}>
              <div className={hero.memoryNote} aria-hidden="true">Wish we could<br />go back.<svg viewBox="0 0 92 48" fill="none"><path d="M3 4c0 31 35 40 75 25m-10-6 14 4-8 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
              <Link href="/history/golden-pheasant-missoula" className={hero.photoLink} aria-label="Read the Golden Pheasant story">
                <figure className={hero.photo}>
                  <Image src="https://1qfgxo5m8zzr2lsf.public.blob.vercel-storage.com/golden%20pheasent.jpg" alt="The yellow Golden Pheasant sign above its red awning on Higgins Avenue, photographed in 1987." width={578} height={640} sizes="(max-width: 680px) 112px, 164px" preload />
                  <figcaption>Golden Pheasant, 1987 <span aria-hidden="true">↗</span></figcaption>
                </figure>
              </Link>
            </div>
          </div>
        </section>

        <section id="the-stories" className="max-w-[1320px] mx-auto px-6 sm:px-8 py-12 md:py-16 scroll-mt-20" aria-labelledby="stories-title">
          <div className="max-w-[1200px] mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-warm-limestone/40 dark:border-warm-limestone/15 pb-4 mb-8">
              <h2 id="stories-title" className="font-serif text-2xl font-semibold text-deep-spruce dark:text-white">Places worth remembering</h2>
              <p className="font-mono text-[10px] text-warm-stone uppercase tracking-widest">{stories.length} stories · More to come</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {stories.map(story => {
                const researchPhoto = getLostStoryPhoto(story.slug)
                const articlePhoto = !researchPhoto && 'articlePhoto' in story ? story.articlePhoto : undefined
                const photo = researchPhoto || articlePhoto || story.photo
                return (
                <Link key={story.slug} prefetch={false} href={`/lost-missoula/${story.slug}`} className="group relative flex flex-col p-5 sm:p-6 rounded-[2rem] bg-white/60 dark:bg-soft-black/40 backdrop-blur-2xl border border-white/60 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.15)] hover:shadow-[0_15px_35px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_15px_35px_rgb(0,0,0,0.3)] transition-shadow duration-300 overflow-hidden text-left w-full h-full focus-visible:outline-2 focus-visible:outline-aged-brass focus-visible:outline-offset-4" aria-label={`Read the story of ${story.name}`}>
                  <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-aged-brass/25 to-transparent" />
                  <figure className="mb-5">
                    <div
                      className={`relative aspect-[16/10] w-full overflow-hidden shadow-inner bg-[#faf8f5] dark:bg-slate-900 border border-warm-limestone/20 dark:border-warm-limestone/5 ${articlePhoto ? 'rounded-md' : 'rounded-[1.25rem]'}`}
                      style={articlePhoto ? { aspectRatio: articlePhoto.aspectRatio } : undefined}
                    >
                      {photo ? (
                        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px" className={articlePhoto ? 'object-contain' : 'object-cover'} style={{ objectPosition: researchPhoto?.position }} />
                      ) : (
                        <FeaturedImage src="" alt={story.name} businessName={story.name} fallbackTone="gold" priority={false} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px" />
                      )}
                    </div>
                    {articlePhoto?.caption && (
                      <figcaption className="mt-2 text-xs leading-relaxed text-smoked-olive dark:text-ivory-paper/75">
                        {articlePhoto.caption}
                      </figcaption>
                    )}
                  </figure>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-aged-brass font-bold">{'cover' in story && story.cover ? 'Food & Drink' : story.category}</span>
                    <span className="text-[9px] text-warm-stone/40 font-mono" aria-hidden="true">•</span>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-warm-stone font-semibold">{story.location}</span>
                  </div>
                  <h3 className="font-serif text-xl font-medium text-deep-spruce dark:text-white leading-snug mb-3 group-hover:text-aged-brass transition-colors">{story.name}</h3>
                  <p className="text-xs text-smoked-olive dark:text-ivory-paper/78 leading-relaxed mb-5 flex-grow">{story.deck}</p>
                  <div className="pt-4 border-t border-dashed border-warm-limestone/40 dark:border-warm-stone/20 flex flex-wrap justify-between items-center gap-x-3 gap-y-2 mt-auto">
                    <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-oxblood-brown dark:text-aged-brass inline-flex items-center gap-2 group-hover:underline">Read the story <span aria-hidden="true">→</span></span>
                    <span className="text-[10px] font-mono text-warm-stone dark:text-ivory-paper/75">Your memories welcome</span>
                  </div>
                </Link>
                )
              })}
            </div>

            <section className="mt-12 md:mt-16 rounded-[2rem] p-7 sm:p-10 bg-white/50 dark:bg-blue-black/40 border border-warm-limestone/50 dark:border-warm-limestone/10" aria-labelledby="contribute-title">
              <div className="grid md:grid-cols-2 gap-7 md:gap-12">
                <div><p className="font-mono text-[10px] uppercase tracking-widest text-aged-brass font-bold mb-3">Add to the story</p><h2 id="contribute-title" className="font-serif text-3xl sm:text-4xl font-semibold text-deep-spruce dark:text-white leading-tight">You remember the place.<br />Help us remember the people.</h2></div>
                <div className="text-sm text-smoked-olive dark:text-ivory-paper/78 leading-relaxed"><p>A first job, a favorite order, the person behind the counter. Open a story above and use its memory form to add the part you remember.</p><p className="mt-4 text-xs">Trevor reviews every contribution before it appears. You can use a nickname or remain anonymous.</p></div>
              </div>
            </section>
            <div className="mt-8 flex flex-col sm:flex-row justify-between gap-4 text-xs text-smoked-olive dark:text-ivory-paper/75">
              <Link href="/history" className="hover:text-aged-brass underline underline-offset-4">← More Missoula history</Link>
              <a href="mailto:history@missoulalegends.com?subject=Lost%20Missoula%3A%20a%20place%20to%20remember" className="hover:text-aged-brass underline underline-offset-4">Which business should we remember next? →</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
