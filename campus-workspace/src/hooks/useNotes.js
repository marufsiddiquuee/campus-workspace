import { useEffect, useState } from 'react'
import { subscribeToNotes } from '@/lib/notes.js'

export function useNotes(uid) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!uid) return undefined

    return subscribeToNotes(
      uid,
      (data) => {
        setNotes(data)
        setError('')
        setLoading(false)
      },
      (err) => {
        console.error(err)
        setError('We could not load your cards. Check your connection and try again.')
        setLoading(false)
      },
    )
  }, [uid])

  return { notes, loading, error }
}
