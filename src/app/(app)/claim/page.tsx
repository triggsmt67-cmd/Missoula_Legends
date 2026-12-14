import type { Metadata } from 'next'
import Link from 'next/link'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import hero from '@/components/ListingHero.module.css'
import ClaimForm from './ClaimPage'
import './claim.css'

export const metadata: Metadata = {
  title: 'Get Your Free Business Listing',
  description:
    'Add or update your Missoula business in the local directory for free. We write the listing and you approve it before it goes live. No website or credit card needed.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/claim' },
}

export default function Page() {
  return (
    <div className="min-h-screen font-sans">
      <Header />
      <main className="claimPage">
        <section id="claim" aria-labelledby="request-title" className={hero.mapSurface}>
          <div className="claimGrid">
            <div className="claimIntro">
              <div className={hero.eyebrow}>Free directory listing</div>
              <h1 id="request-title">
                Tell us about <em>your business.</em>
              </h1>
              <p>
                Whether you run a shop on Higgins, work from home or bring your tools to the job, your
                business belongs in the Missoula directory.
              </p>
            </div>

            <ClaimForm />

            <div className="claimProcess">
              <h2>What happens next</h2>
              <p>
                I’ll get in touch within three business days to ask about your work, hours and photos.
                I’ll write your page and send it to you for approval before it goes live.
              </p>
              <p className="signature">Trevor Riggs</p>
              <a href="mailto:trevor@missoulalegends.com">trevor@missoulalegends.com</a>
            </div>
          </div>
        </section>

        <section aria-labelledby="listing-questions" className="claimQuestions">
          <h2 id="listing-questions">About your free listing</h2>
          <details>
            <summary>Can I update a business that’s already listed?</summary>
            <p>
              Yes. Find your page in the <Link href="/directory">directory</Link> and tell us what needs
              changing in the notes above. You can also email Trevor to correct or remove a listing.
            </p>
          </details>
          <details>
            <summary>Do I need a storefront or a website?</summary>
            <p>
              No. Home businesses, mobile services, makers, independent professionals and local shops are
              all welcome. If you travel to your customers, tell us the area you serve.
            </p>
          </details>
          <details>
            <summary>What does a listing include?</summary>
            <p>
              We’ll describe what you do, where you work and how customers can reach you. We can include
              your hours and photos, too. You’ll get a link to share once you approve the page.
            </p>
          </details>
          <details>
            <summary>Is there a fee later?</summary>
            <p>
              Your core listing stays free. You don’t need a credit card or a social media account.
              Trevor also runs True Path Digital. Its marketing services are optional and buying them has
              no effect on your listing or our editorial coverage. Read our{' '}
              <Link href="/disclosure">disclosure policy</Link>.
            </p>
          </details>
          <a className="backToClaim" href="#claim">
            Back to the form ↑
          </a>
        </section>
      </main>
      <Footer />
    </div>
  )
}
