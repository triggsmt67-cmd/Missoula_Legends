import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { lostStories } from '@/data/lost-missoula'
import { getLostStoryPhoto } from '@/data/lost-missoula-photos'
import { getDraftLostStory, getPublishedLostStory } from '@/lib/lost-missoula-stories'
import { FeaturedImage } from '@/components/FeaturedImage'
import { isPayloadConfigured } from '@/lib/runtime-config'
import { loadMemoryThread } from '@/lib/memory-thread'
import { MemoryThread } from '../MemoryThread'
import { MemoryDrawer, MemoryDrawerButton } from '../MemoryDrawer'
import { StoryCover } from '../StoryCover'
import styles from '../page.module.css'

export const dynamic = 'force-dynamic'

type StoryPageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string | string[] }> }

export async function generateMetadata({ params, searchParams }: StoryPageProps): Promise<Metadata> {
  if ((await searchParams).preview === '1') return { title: 'Story preview | Missoula Legends', robots: { index: false, follow: false } }
  const { slug } = await params
  const story = await getPublishedLostStory(slug)
  if (!story) return { title: 'Story not found', robots: { index: false, follow: false } }
  return { title: `${story.name}: ${story.headline}`, description: story.deck, alternates: { canonical: `/lost-missoula/${slug}` }, robots: { index: false, follow: true }, openGraph: { title: `${story.name} | Lost Missoula`, description: story.deck, url: `/lost-missoula/${slug}` } }
}

export default async function LostStoryPage({ params, searchParams }: StoryPageProps) {
  const { slug } = await params
  const editorPreview = (await searchParams).preview === '1'
  const story = editorPreview ? await getDraftLostStory(slug) : await getPublishedLostStory(slug)
  if (!story) notFound()
  const researchPhoto = getLostStoryPhoto(slug)
  const photo = researchPhoto || story.articlePhoto || story.photo
  const thread = await loadMemoryThread(slug)
  const preview = editorPreview || process.env.LOST_MISSOULA_PREVIEW === '1' || !isPayloadConfigured()
  const date = story.publishedAt
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(story.publishedAt))
    : story.cover ? 'December 10, 2026' : null

  return (
    <MemoryDrawer storySlug={story.slug} storyName={story.name} preview={preview}>
    <div className={styles.page}>
      <Header />
      <main className={styles.container}>
        {editorPreview && <p role="status" style={{ padding: '12px 16px', border: '1px solid currentColor', marginBottom: '20px' }}><strong>Draft preview</strong> — Only signed-in editors can see this version. Save your draft and refresh to review changes.</p>}
        <article>
          <header className={styles.storyHeader}>
            <Link href="/lost-missoula" className={styles.backLink}>← Lost Missoula</Link>
            <div className={styles.storyHero}>
              <div><span className={styles.label}>{story.name} · {story.location}</span><h1>{story.headline}</h1><p className={styles.deck}>{story.deck}</p><MemoryDrawerButton>I remember this place</MemoryDrawerButton></div>
              {photo ? (
                <figure className={styles.archivePhoto}>
                  <div style={{ aspectRatio: researchPhoto?.aspectRatio ?? story.articlePhoto?.aspectRatio }}><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 960px) 90vw, 480px" className="object-cover" style={{ objectPosition: researchPhoto?.position }} /></div>
                  {photo.caption ? <figcaption>{photo.caption}</figcaption> : null}
                </figure>
              ) : story.cover ? <StoryCover kind={story.cover} /> : (
                <div className={styles.archivePhoto}>
                  <div><FeaturedImage src="" alt="" businessName={story.name} fallbackTone="gold" priority={false} /></div>
                </div>
              )}
            </div>
            <div className={styles.storyMeta}><span>By {story.author || 'Trevor Riggs'}{date && ` · ${date}`}</span><span>Lost Missoula / {story.category}</span></div>
          </header>
          <div className={styles.articleGrid}>
            <div>
              <div className={styles.prose}>{story.sections.map((section, index) => (
                <section key={index}>
                  {section.title ? <h2>{section.title}</h2> : null}
                  {section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
                </section>
              ))}</div>
              <MemoryThread storySlug={story.slug} initial={thread} />
            </div>
            <aside className={styles.memorySidebar} aria-labelledby="contribute-title">
              <div className={styles.memoryInvitation}>
              <span className={styles.invitationStamp}>Were you there?</span>
              <h2 id="contribute-title">Some details<br />only you know.</h2>
              <p>A first job. A favorite booth. Someone we should remember. Help us fill in the picture.</p>
              <MemoryDrawerButton>Add your memory</MemoryDrawerButton>
              <small>A few sentences are plenty.<br />Every memory is reviewed.</small>
              </div>
              <a href="#reader-memories" className={styles.readMemories}>See what others remember <span aria-hidden="true">↓</span></a>
            </aside>
          </div>
        </article>

        <div className={styles.collectionFooter}><Link href="/lost-missoula">← Back to Lost Missoula</Link><Link href={`/lost-missoula/${lostStories.find(other => other.slug !== slug)!.slug}`}>Read another story →</Link></div>

              <section className={`${styles.sources} ${styles.finalSources}`} aria-labelledby="sources-title">
                <h2 id="sources-title">Sources &amp; reporting notes</h2>
                <ul>{story.sources.map(source => <li key={source.url}><a href={source.url}>{source.title}</a></li>)}</ul>
                {researchPhoto ? (
                  <p><strong>Photo credit:</strong> Published in <a href={researchPhoto.sourceUrl}>{researchPhoto.sourceTitle}</a>. {researchPhoto.credit} Research preview; reuse permission pending.</p>
                ) : photo?.credit ? <p><strong>Photo credit:</strong> {photo.credit}</p> : null}
                <p>{story.reportingNote} {!photo && story.cover ? 'The cover is an editorial illustration, not an archival image. ' : null}<a href="mailto:history@missoulalegends.com">Send a correction or source.</a></p>
              </section>
      </main>
      <Footer />
    </div>
    </MemoryDrawer>
  )
}
