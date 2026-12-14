// Only the last public listing slug persists across visits. The current tab also
// remembers when it last showed the homepage, so reloads don't skip a postcard.
const key = 'missoula-legends:postcard'
const seenAtKey = key + ':seen-at'
const visitWindow = 30 * 60 * 1000

type VisitStorage = Pick<Window, 'localStorage' | 'sessionStorage'>

export function postcardForVisit(slugs: string[], storage: VisitStorage, now = Date.now()) {
  if (!slugs.length) return null

  try {
    const tab = storage.sessionStorage
    const current = tab.getItem(key)
    const elapsed = now - Number(tab.getItem(seenAtKey))

    if (current && slugs.includes(current) && elapsed >= 0 && elapsed < visitWindow) {
      tab.setItem(seenAtKey, String(now))
      return current
    }

    const previous = storage.localStorage.getItem(key)
    const next = slugs[(slugs.indexOf(previous ?? '') + 1) % slugs.length]
    tab.setItem(key, next)
    tab.setItem(seenAtKey, String(now))
    storage.localStorage.setItem(key, next)
    return next
  } catch {
    // Private browsing and browser privacy settings can disable storage.
    return slugs[0]
  }
}
