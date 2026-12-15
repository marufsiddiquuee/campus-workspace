import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Inbox, ListOrdered, Plus, Search, Shuffle } from 'lucide-react'
import NoteForm from '@/components/NoteForm.jsx'
import NoteItem from '@/components/NoteItem.jsx'
import PageHeading from '@/components/layout/PageHeading.jsx'
import { Alert } from '@/components/ui/alert.jsx'
import { Button } from '@/components/ui/button.jsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.jsx'
import { Input } from '@/components/ui/input.jsx'
import { useAuth } from '@/context/AuthContext.jsx'
import { useNotes } from '@/hooks/useNotes.js'
import { createNote, deleteNote, updateNote, validateNote } from '@/lib/notes.js'

// Small seeded PRNG, so one shuffle stays stable while the deck updates.
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWith(list, seed) {
  const random = mulberry32(seed)
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function Notes() {
  const { user } = useAuth()
  const { notes, loading, error: loadError } = useNotes(user.uid)
  const [searchParams, setSearchParams] = useSearchParams()

  const [createOpen, setCreateOpen] = useState(() => searchParams.get('new') === '1')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [query, setQuery] = useState('')
  const [shuffleSeed, setShuffleSeed] = useState(null)

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    const filtered = notes.filter(
      (note) => !term || note.title.toLowerCase().includes(term) || note.content.toLowerCase().includes(term),
    )
    return shuffleSeed === null ? filtered : shuffleWith(filtered, shuffleSeed)
  }, [notes, query, shuffleSeed])

  function closeCreate() {
    setCreateOpen(false)
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }

  async function saveNew(values) {
    const problem = validateNote(values)
    if (problem) throw new Error(problem)
    setBusy(true)
    try {
      await createNote(user.uid, values)
      closeCreate()
    } catch (err) {
      console.error(err)
      throw new Error('Could not save this note. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  async function saveEdit(values) {
    const problem = validateNote(values)
    if (problem) throw new Error(problem)
    setBusy(true)
    try {
      await updateNote(editing.id, values)
      setEditing(null)
    } catch (err) {
      console.error(err)
      throw new Error('Could not save your changes. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function removeNote() {
    setBusy(true)
    setActionError('')
    try {
      await deleteNote(deleting.id)
      setDeleting(null)
    } catch (err) {
      console.error(err)
      setActionError('Could not delete this note. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Your notes"
        title="My Notes"
        description="Add, read, edit and remove your notes. Flip a card to reveal its content."
        actions={
          <Button variant="accent" onClick={() => setCreateOpen(true)}>
            <Plus /> New note
          </Button>
        }
      />

      {loadError && (
        <Alert variant="destructive" role="alert" className="mb-6">
          {loadError}
        </Alert>
      )}
      {actionError && (
        <Alert variant="destructive" role="alert" className="mb-6">
          {actionError}
        </Alert>
      )}

      <div className="mb-8 flex flex-col gap-3 rounded-xl border border-border bg-card/80 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="search" className="sr-only">
            Search notes
          </label>
          <Input
            id="search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your notes"
            className="pl-9"
          />
        </div>

        <Button
          variant={shuffleSeed === null ? 'outline' : 'default'}
          size="sm"
          onClick={() => setShuffleSeed(Date.now())}
        >
          <Shuffle /> {shuffleSeed === null ? 'Shuffle deck' : 'Shuffle again'}
        </Button>
        {shuffleSeed !== null && (
          <Button variant="ghost" size="sm" onClick={() => setShuffleSeed(null)}>
            <ListOrdered /> Newest first
          </Button>
        )}
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading your notes…</p>
      ) : notes.length === 0 ? (
        <div className="grid place-items-center gap-4 rounded-xl border border-dashed border-border bg-card/60 p-12 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
            <Inbox className="size-5" aria-hidden="true" />
          </span>
          <p className="font-display text-2xl">No notes yet</p>
          <p className="max-w-sm text-muted-foreground">Write a title and its content to start your notes.</p>
          <Button variant="accent" onClick={() => setCreateOpen(true)}>
            <Plus /> Create a note
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No notes match “{query}”.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((note) => (
            <li key={note.id}>
              <NoteItem note={note} onEdit={setEditing} onDelete={setDeleting} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={createOpen} onOpenChange={(open) => (open ? setCreateOpen(true) : closeCreate())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New note</DialogTitle>
            <DialogDescription>Saved to your account as soon as you confirm.</DialogDescription>
          </DialogHeader>
          <NoteForm submitLabel="Add note" busy={busy} onSubmit={saveNew} onCancel={closeCreate} />
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit note</DialogTitle>
            <DialogDescription>Your changes update the note in your account.</DialogDescription>
          </DialogHeader>
          {editing && (
            <NoteForm
              key={editing.id}
              initialValues={editing}
              submitLabel="Save changes"
              busy={busy}
              onSubmit={saveEdit}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this note?</DialogTitle>
            <DialogDescription>“{deleting?.title}” will be removed permanently. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Keep note
            </Button>
            <Button variant="destructive" onClick={removeNote} disabled={busy}>
              {busy ? 'Deleting…' : 'Delete note'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
