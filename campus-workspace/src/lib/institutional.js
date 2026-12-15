// Accepted domain: ac.bd, including institutional subdomains such as student@iiuc.ac.bd.
// The same rule is enforced in firestore.rules.
const INSTITUTIONAL_EMAIL = /^[^\s@]+@([a-z0-9-]+\.)*ac\.bd$/i

export const DOMAIN_HELP = 'Use your institutional email ending in .ac.bd (for example, name@iiuc.ac.bd).'

export function normaliseEmail(email = '') {
  return email.trim().toLowerCase()
}

export function isInstitutionalEmail(email = '') {
  return INSTITUTIONAL_EMAIL.test(normaliseEmail(email))
}

// The single gate for private pages: verified email on the institutional domain.
export function isWorkspaceUser(user) {
  return Boolean(user && user.emailVerified && isInstitutionalEmail(user.email ?? ''))
}

// Friendly text for Firebase error codes. Errors raised by the app use "app/" codes.
const FIREBASE_MESSAGES = {
  'auth/invalid-email': 'That email address is not valid.',
  'auth/email-already-in-use': 'An account already exists for this email. Try signing in instead.',
  'auth/weak-password': 'Your password must be at least 6 characters.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/user-not-found': 'Email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/cancelled-popup-request': 'Google sign-in was cancelled.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in the Firebase console yet.',
}

export function authErrorMessage(error) {
  if (error?.code?.startsWith('app/')) return error.message
  return FIREBASE_MESSAGES[error?.code] ?? 'Something went wrong. Please try again.'
}
