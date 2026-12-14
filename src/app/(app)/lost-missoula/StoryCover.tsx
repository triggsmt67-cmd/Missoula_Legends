import styles from './page.module.css'
import type { LostStory } from '@/data/lost-missoula'

export function StoryCover({ kind, large = false }: { kind: NonNullable<LostStory['cover']>; large?: boolean }) {
  return (
    <div className={`${styles.cover} ${styles[kind]} ${large ? styles.largeCover : ''}`} aria-hidden="true">
      <div className={styles.coverBorder} />
      {kind === 'drive-in' ? <>
        <span className={styles.coverKicker}>A little taste of old Missoula</span>
        <span className={styles.cover93}>93</span>
        <span className={styles.coverName}>STOP &amp; GO</span>
        <svg className={styles.foodDrawing} viewBox="0 0 400 160" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M62 92c3-48 137-48 142 0H62Zm-6 12 22 9 23-8 25 9 22-9 26 9 24-8 13 8M60 124h145M63 136c6 17 132 17 139 0H63Z" />
          <path d="m252 91 9 61h63l10-61h-82ZM259 87l-8-47 11-2 10 49m5 0-4-62 12-1 5 63m7 0 4-54 12 1-3 53m9 0 11-41 10 3-9 38" />
          <path d="m94 78 4 3m31-9 3 3m26 0 4 2m21 7 3 1" />
          <path d="M26 156h332" />
        </svg>
        <span className={styles.coverFoot}>Burgers. Fries. And that sauce.</span>
      </> : kind === 'pizza' ? <>
        <span className={styles.coverKicker}>A Missoula pizza night</span>
        <span className={styles.pizzaTitle}>Tower<br /><i>Pizza</i></span>
        <svg className={styles.pizzaDrawing} viewBox="0 0 220 220" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="110" cy="110" r="88"/><circle cx="110" cy="110" r="77"/><path d="m110 110 0-77m0 77 66-39m-66 39 66 39m-66-39v77m0-77-66 39m66-39L44 71"/>{[[83,62],[143,81],[155,128],[128,161],[78,145],[63,101]].map(([x,y])=><circle key={x} cx={x} cy={y} r="10"/>)}</svg>
        <span className={styles.coverFoot}>One more slice. One more story.</span>
      </> : <>
        <span className={styles.coverKicker}>Around the Greenacres table</span>
        <span className={styles.bugsTitle}>Bug’s<br /><i>Bar-B-Q</i></span>
        <svg className={styles.pieDrawing} viewBox="0 0 280 150" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><ellipse cx="140" cy="120" rx="108" ry="15"/><path d="m60 76 16 43h128l16-43M51 73c8-11 14 5 23-4s15 5 24-4 14 5 23-4 14 5 23-4 14 5 23-4 14 5 23-4 14 5 23-3 14 4 18 9M62 65c29-37 126-37 155-3M116 42l-8 13m31-16-1 13m25-9 7 12M128 20c-10-9 7-12 0-21m26 23c-10-9 7-12 0-21"/></svg>
        <span className={styles.coverFoot}>The people behind the counter.</span>
      </>}
    </div>
  )
}
