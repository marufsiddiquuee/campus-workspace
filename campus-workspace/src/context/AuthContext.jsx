import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { auth } from '@/lib/firebase.js'
import { DOMAIN_HELP, isInstitutionalEmail, isWorkspaceUser, normaliseEmail } from '@/lib/institutional.js'

const AuthContext = createContext(null)

const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

function appError(code, message) {
  return Object.assign(new Error(message), { code })
}

function assertInstitutional(email) {
  if (!isInstitutionalEmail(email)) throw appError('app/not-institutional', DOMAIN_HELP)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  // While register, login or Google sign-in is running, the listener must not sign
  // the account out early. Each flow signs out itself once its own steps are done.
  const holdRef = useRef(false)

  useEffect(() => {
    // Runs on page load and on every sign-in or sign-out. A refresh keeps a valid session.
    return onAuthStateChanged(auth, async (current) => {
      if (current && !isWorkspaceUser(current)) {
        setUser(null)
        if (!holdRef.current) await signOut(auth) // restored sessions get the same checks
      } else {
        setUser(current)
      }
      setLoading(false)
    })
  }, [])

  async function holding(task) {
    holdRef.current = true
    try {
      return await task()
    } finally {
      holdRef.current = false
    }
  }

  const register = useCallback(
    (email, password) =>
      holding(async () => {
        assertInstitutional(email)
        const { user: created } = await createUserWithEmailAndPassword(auth, normaliseEmail(email), password)
        await sendEmailVerification(created)
        // The account stays unusable until its email is verified.
        await signOut(auth)
      }),
    [],
  )

  const login = useCallback(
    (email, password) =>
      holding(async () => {
        assertInstitutional(email)
        const { user: signedIn } = await signInWithEmailAndPassword(auth, normaliseEmail(email), password)
        if (!signedIn.emailVerified) {
          await sendEmailVerification(signedIn)
          await signOut(auth)
          throw appError('app/unverified', 'Verify your email first. We have sent a fresh verification link.')
        }
      }),
    [],
  )

  const loginWithGoogle = useCallback(
    () =>
      holding(async () => {
        const { user: signedIn } = await signInWithPopup(auth, googleProvider)
        if (!isWorkspaceUser(signedIn)) {
          await signOut(auth)
          if (!isInstitutionalEmail(signedIn.email ?? '')) {
            throw appError('app/not-institutional', `This Google account is not an institutional account. ${DOMAIN_HELP}`)
          }
          throw appError('app/unverified', 'Your Google account email must be verified before you can continue.')
        }
      }),
    [],
  )

  const logout = useCallback(() => signOut(auth), [])

  const value = useMemo(
    () => ({ user, loading, register, login, loginWithGoogle, logout }),
    [user, loading, register, login, loginWithGoogle, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
