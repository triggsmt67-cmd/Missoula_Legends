import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

type Props = {
  title: string
  desc: string
  href: string
  icon: React.ReactNode
  backText: string
  bgImage?: string
}

export function PillarCard({ title, desc, href, icon, backText, bgImage }: Props) {
  return (
    <Link
      href={href}
      aria-label={title}
      className="group relative flex min-h-[clamp(145px,44vw,220px)] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-white/20 bg-deep-spruce p-3 text-left shadow-lg transition-shadow duration-500 hover:shadow-[0_20px_40px_rgb(0,0,0,0.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aged-brass sm:p-5 md:min-h-[350px] md:rounded-[2.5rem] md:p-8 lg:min-h-[400px]"
    >
      {bgImage && (
        <Image
          src={bgImage}
          alt=""
          fill
          sizes="(max-width: 1023px) 45vw, (max-width: 1320px) 31vw, 400px"
          quality={65}
          className="object-cover brightness-90 contrast-[1.1] sepia-[0.2] transition-transform duration-1000 group-hover:sepia-0 motion-safe:group-hover:scale-110 md:brightness-[0.6] md:group-hover:brightness-[0.4]"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" />
      <div
        aria-hidden="true"
        className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full border border-white/30 bg-black/25 text-white shadow-sm backdrop-blur-md transition-colors group-hover:bg-aged-brass group-hover:text-black md:top-6 md:right-6 md:size-12 md:bg-white/10 max-md:[&_svg]:size-4"
      >
        {icon}
      </div>
      <div className="relative mt-auto pt-10 transition-transform duration-500 md:pt-0 md:motion-safe:group-hover:-translate-y-2">
        <h3 className="font-serif text-[clamp(1.25rem,5.5vw,1.65rem)] leading-[1.06] font-medium text-balance text-white drop-shadow-md transition-colors md:mb-3 md:text-3xl md:leading-tight md:font-normal md:group-hover:text-aged-brass">
          {title}
        </h3>
        <p className="mb-6 hidden text-sm leading-relaxed font-normal text-ivory-paper/90 drop-shadow md:block">
          {desc}
        </p>
        <div className="hidden items-center justify-between gap-2 border-t border-white/20 pt-5 md:flex">
          <span className="font-mono text-[10px] font-bold tracking-widest text-white uppercase transition-colors duration-300 group-hover:text-aged-brass">
            Explore Category &rarr;
          </span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[9px] tracking-widest text-white/80 uppercase backdrop-blur-sm">
            {backText.replace('Entering the ', '').replace('...', '')}
          </span>
        </div>
      </div>
    </Link>
  )
}
