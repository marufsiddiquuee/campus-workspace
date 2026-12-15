import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase.js'

// The only collection in the app. Each document stores title, content, userId and createdAt.
export const NOTES = 'notes'

export const MAX_TITLE = 120
export const MAX_CONTENT = 2000

// Returns a message for the first problem, or null when the note is valid.
export function validateNote({ title = '', content = '' }) {
  if (!title.trim()) return 'Add a title for this note.'
  if (title.trim().length > MAX_TITLE) return `The title must be ${MAX_TITLE} characters or fewer.`
  if (!content.trim()) return 'Write some content for this note.'
  if (content.trim().length > MAX_CONTENT) return `The content must be ${MAX_CONTENT} characters or fewer.`
  return null
}

// Only the two user-editable fields. userId and createdAt are set by createNote.
export function toPayload({ title = '', content = '' }) {
  return { title: title.trim(), content: content.trim() }
}

const toMillis = (timestamp) => (timestamp?.toMillis ? timestamp.toMillis() : Date.now())

// Live listener limited to the signed-in user's own documents.
export function subscribeToNotes(uid, onData, onError) {
  const q = query(collection(db, NOTES), where('userId', '==', uid))
  return onSnapshot(
    q,
    (snapshot) => {
      const notes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      // Sorted in the app, so no composite index is needed.
      notes.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
      onData(notes)
    },
    onError,
  )
}

export function createNote(uid, fields) {
  return addDoc(collection(db, NOTES), {
    ...toPayload(fields),
    userId: uid,
    createdAt: serverTimestamp(),
  })
}

export function updateNote(id, fields) {
  return updateDoc(doc(db, NOTES, id), toPayload(fields))
}

export function deleteNote(id) {
  return deleteDoc(doc(db, NOTES, id))
}
