export type LostMissoulaSource = { title: string; url: string }

export function parseLostMissoulaSources(input: string):
  | { sources: LostMissoulaSource[]; errors: [] }
  | { sources: []; errors: string[] } {
  const sources: LostMissoulaSource[] = []
  const errors: string[] = []
  const seen = new Set<string>()

  input.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim()
    if (!line) return
    const separator = line.lastIndexOf(' | ')
    const title = separator < 0 ? '' : line.slice(0, separator).trim()
    const url = separator < 0 ? '' : line.slice(separator + 3).trim()
    try {
      if (!title || !/^https?:\/\//i.test(url) || /\s/.test(url)) throw new Error()
      const parsed = new URL(url)
      if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) throw new Error()
    } catch {
      errors.push(`Line ${index + 1}: use a source title | complete HTTP or HTTPS URL.`)
      return
    }
    if (!seen.has(url)) {
      seen.add(url)
      sources.push({ title, url })
    }
  })
  if (!sources.length && !errors.length) errors.push('Paste at least one source.')
  return errors.length ? { sources: [], errors } : { sources, errors: [] }
}
