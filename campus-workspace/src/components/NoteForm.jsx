import { useState } from 'react'
import FormField from '@/components/FormField.jsx'
import { Alert } from '@/components/ui/alert.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { MAX_CONTENT, MAX_TITLE, validateNote } from '@/lib/notes.js'

export default function NoteForm({ initialValues, submitLabel = 'Save note', busy = false, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    title: initialValues?.title ?? '',
    content: initialValues?.content ?? '',
  })
  const [error, setError] = useState('')

  function handleChange(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = validateNote(values)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err.message || 'Could not save this note. Try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      {error && (
        <Alert variant="destructive" role="alert">
          {error}
        </Alert>
      )}

      <FormField id="title" label="Title" hint="The front of the card">
        <Input
          id="title"
          value={values.title}
          onChange={handleChange('title')}
          placeholder="What does a closure capture?"
          maxLength={MAX_TITLE}
          autoFocus
        />
      </FormField>

      <FormField id="content" label="Content" hint="Revealed when you flip">
        <Textarea
          id="content"
          value={values.content}
          onChange={handleChange('content')}
          placeholder="The variables from its enclosing scope, kept alive for as long as the function exists."
          maxLength={MAX_CONTENT}
        />
      </FormField>

      <div className="flex flex-wrap justify-end gap-2 pt-1">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="accent" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
