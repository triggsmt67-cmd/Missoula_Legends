import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-warm-limestone/30 dark:border-warm-limestone/10 bg-soft-black text-ivory-paper py-6 sm:py-7 text-left [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-aged-brass [&_a:focus-visible]:outline-offset-4">
      <div className="max-w-[1320px] mx-auto px-6 sm:px-8 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <p className="text-[10px] font-mono tracking-wide text-warm-stone uppercase">
              © {new Date().getFullYear()} Missoula Legends. All rights reserved.
            </p>
            <p className="text-[10px] text-warm-stone mt-1">
              Powered by <a href="https://truepath406.com" target="_blank" rel="noopener noreferrer" className="hover:text-aged-brass transition-colors underline">True Path Digital</a>
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-mono uppercase tracking-wide font-semibold text-warm-stone">
            <Link href="/directory" className="hover:text-aged-brass transition-colors">
              Directory
            </Link>
            <Link href="/history" className="hover:text-aged-brass transition-colors">
              History
            </Link>
            <Link href="/stories" className="hover:text-aged-brass transition-colors">
              Editorial
            </Link>
            <Link href="/support" className="hover:text-aged-brass transition-colors">
              Support
            </Link>
            <Link href="/partner" className="hover:text-aged-brass transition-colors">
              Partner
            </Link>
            <Link href="/claim" className="hover:text-aged-brass transition-colors">
              Get Listed Free
            </Link>
          </nav>
        </div>
        <div className="border-t border-warm-limestone/10 pt-3 flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3">
          <p className="text-[10px] text-warm-stone leading-relaxed">
            Independent local publication. Free core listings. Sponsored content is labeled.
          </p>
          <nav aria-label="Policies and sitemaps" className="flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-warm-stone">
            <Link href="/privacy" className="hover:text-aged-brass transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-aged-brass transition-colors">Terms</Link>
            <Link href="/content-use" className="hover:text-aged-brass transition-colors">Content use</Link>
            <Link href="/disclosure" className="hover:text-aged-brass transition-colors">Disclosure</Link>
            <Link href="/sitemap" className="hover:text-aged-brass transition-colors">Sitemap</Link>
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-aged-brass transition-colors">XML</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
