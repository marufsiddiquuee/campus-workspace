import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Clock, Layers, Sparkles } from 'lucide-react'
import PageHeading from '@/components/layout/PageHeading.jsx'
import SummaryCard from '@/components/SummaryCard.jsx'
import { Alert } from '@/components/ui/alert.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { useAuth } from '@/context/AuthContext.jsx'
import { useNotes } from '@/hooks/useNotes.js'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

// "student.name@iiuc.ac.bd" -> "Student name"
function displayName(email = '') {
  const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim()
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : 'there'
}

function formatDate(timestamp) {
  const date = timestamp?.toDate?.()
  if (!date) return 'Saving…'
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Dashboard() {
  const { user } = useAuth()
  const { notes, loading, error } = useNotes(user.uid)

  const stats = useMemo(() => {
    const now = Date.now()
    const thisWeek = notes.filter((note) => {
      const created = note.createdAt?.toMillis?.() ?? now
      return now - created <= WEEK_MS
    }).length
    const words = notes.reduce((sum, note) => sum + note.content.split(/\s+/).filter(Boolean).length, 0)
    return { total: notes.length, thisWeek, words, latest: notes[0] }
  }, [notes])

  return (
    <>
      <PageHeading
        eyebrow="Overview"
        title={`Welcome back, ${displayName(user.email)}`}
        description="A quick look at your notes. Open My Notes to read, edit or add more."
        actions={
          <Button asChild variant="accent">
            <Link to="/notes?new=1">New note</Link>
          </Button>
        }
      />

      {error && (
        <Alert variant="destructive" role="alert" className="mb-6">
          {error}
        </Alert>
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading your notes…</p>
      ) : stats.total === 0 ? (
        <Card className="grid place-items-center gap-4 p-10 text-center">
          <p className="font-display text-2xl">Your workspace is empty.</p>
          <p className="max-w-sm text-muted-foreground">
            Write your first note, such as a definition or a formula from this week's lecture.
          </p>
          <Button asChild variant="accent">
            <Link to="/notes?new=1">Create your first note</Link>
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryCard label="Total notes" value={stats.total} hint="Saved to your account" icon={Layers} />
            <SummaryCard label="Added this week" value={stats.thisWeek} hint="In the last seven days" icon={CalendarDays} tone="accent" />
            <SummaryCard label="Words written" value={stats.words.toLocaleString()} hint="Across all notes" icon={Sparkles} tone="success" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle>Latest note</CardTitle>
                <CardDescription>The most recent note you added.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                <p className="font-display text-2xl leading-snug break-words">{stats.latest.title}</p>
                <p className="line-clamp-4 text-sm leading-relaxed whitespace-pre-wrap break-words text-muted-foreground">
                  {stats.latest.content}
                </p>
                <p className="mt-2 flex items-center gap-2 font-mono text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden="true" /> {formatDate(stats.latest.createdAt)}
                </p>
                <Button asChild variant="link" className="mt-3 w-fit px-0">
                  <Link to="/notes">Open My Notes →</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recently added</CardTitle>
                <CardDescription>Your four newest notes.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-4">
                  {notes.slice(0, 4).map((note) => (
                    <li key={note.id} className="border-b border-border/70 pb-4 last:border-0 last:pb-0">
                      <p className="truncate font-medium">{note.title}</p>
                      <p className="font-mono text-xs text-muted-foreground">{formatDate(note.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  )
}
