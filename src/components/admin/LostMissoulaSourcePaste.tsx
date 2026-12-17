'use client'

import { useForm, useFormProcessing } from '@payloadcms/ui'
import { useState } from 'react'
import { parseLostMissoulaSources } from '@/lib/parse-lost-missoula-sources'

export function LostMissoulaSourcePaste() {
  const { getField, addFieldRow, removeFieldRow, disabled } = useForm()
  const processing = useFormProcessing()
  const [input, setInput] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<string[]>([])

  const applySources = () => {
    const result = parseLostMissoulaSources(input)
    setErrors(result.errors)
    setMessage('')
    if (result.errors.length) return

    // The editor explicitly replaces the list. Nothing is persisted until Save Draft or Publish.
    const existing = getField('sources')?.rows?.length ?? 0
    for (let index = existing - 1; index >= 0; index--) {
      removeFieldRow({ path: 'sources', rowIndex: index })
    }
    result.sources.forEach(({ title, url }, rowIndex) => {
      addFieldRow({
        path: 'sources',
        schemaPath: 'sources',
        rowIndex,
        subFieldState: {
          title: { value: title, initialValue: title, valid: true, passesCondition: true },
          url: { value: url, initialValue: url, valid: true, passesCondition: true },
        },
      })
    })
    setMessage(`${result.sources.length} source(s) imported. Review below, then save the draft.`)
    setInput('')
  }

  return (
    <div className="field-type textarea" style={{ marginBottom: '24px' }}>
      <label htmlFor="lost-missoula-source-paste" className="field-label">Paste all sources</label>
      <p>Paste one source per line from Notion: Source title | https://example.com/source. This replaces the source list below when you click Apply; it does not save or publish the story.</p>
      <textarea
        id="lost-missoula-source-paste"
        rows={7}
        value={input}
        onChange={(event) => { setInput(event.target.value); setErrors([]); setMessage('') }}
        disabled={disabled || processing}
        placeholder="Newspaper article | https://example.com/article"
        style={{ display: 'block', width: '100%', font: 'inherit', padding: '12px', border: '1px solid var(--theme-elevation-150)', color: 'var(--theme-text)', background: 'var(--theme-input-bg)' }}
      />
      <button
        type="button"
        className="btn btn--style-secondary btn--size-medium"
        onClick={applySources}
        disabled={disabled || processing || !input.trim()}
      >Apply — replace sources</button>
      {errors.length > 0 && <ul role="alert" style={{ color: 'var(--theme-error-500)' }}>{errors.map(error => <li key={error}>{error}</li>)}</ul>}
      {message && <p role="status">{message}</p>}
    </div>
  )
}
