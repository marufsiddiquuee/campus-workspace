import { useState } from 'react'
import { Pencil, RotateCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { cn } from '@/lib/utils.js'

function formatDate(timestamp) {
  const date = timestamp?.toDate?.()
  if (!date) return 'Saving…'
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

// A single note shown as an index card. Front = title, back = content.
// Receives its data and handlers as props from the Notes page.
export default function NoteItem({ note, onEdit, onDelete }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <article className="flip-scene min-h-64" aria-label={`Note: ${note.title}`}>
      <div className={cn('flip-inner min-h-64', flipped && 'is-flipped')}>
        {/* Front */}
        <div
          className="flip-face ruled-paper flex flex-col rounded-xl border border-border py-5 pr-5 pl-[3.25rem] shadow-sm"
          inert={flipped}
        >
          <p className="font-mono text-xs text-muted-foreground">{formatDate(note.createdAt)}</p>
          <h3 className="mt-3 line-clamp-4 text-xl leading-snug break-words">{note.title}</h3>

          <div className="mt-auto pt-4">
            <Button variant="link" size="sm" className="px-0" onClick={() => setFlipped(true)}>
              Reveal content →
            </Button>
          </div>

          <div className="mt-2 flex items-center justify-end gap-0.5 border-t border-border/70 pt-3">
            <Button variant="ghost" size="icon" onClick={() => onEdit(note)} aria-label="Edit note" title="Edit note">
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(note)}
              aria-label="Delete note"
              title="Delete note"
              className="text-destructive hover:text-destructive"
            >
              <Trash2 />
            </Button>
          </div>
        </div>

        {/* Back */}
        <div
          className="flip-face flip-face-back ruled-paper flex flex-col rounded-xl border border-border py-5 pr-5 pl-[3.25rem] shadow-sm"
          inert={!flipped}
        >
          <p className="font-mono text-xs tracking-widest text-accent uppercase">Content</p>
          <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1 text-[0.95rem] leading-[1.7rem] break-words whitespace-pre-wrap">
            {note.content}
          </div>
          <div className="pt-3">
            <Button variant="link" size="sm" className="px-0" onClick={() => setFlipped(false)}>
              <RotateCw /> Flip back
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
