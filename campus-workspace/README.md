# Campus Workspace (MP5 and MP6)

**CSE-2340 Software Development I · Mini Project 5–6**

Campus Workspace extends the Secure Login Portal and Notes project from Week 14 (`w14_c3c4_secure_portal_upgraded`). It is a React single-page application that uses Firebase Authentication and Cloud Firestore. Students sign in with an institutional `@ac.bd` email, verify it, and then keep private notes in a simple notes area. Each note can be flipped like an index card to test recall.

- **Live site:** `<add your Firebase Hosting URL>`
- **GitHub repository:** `<add your repository URL>`

## Features

- **Landing page** (`/`) with sign-in and registration links.
- **Registration and login** for `@ac.bd` addresses, including subdomains such as `student@iiuc.ac.bd`. Email and password, plus optional Google sign-in with the same checks.
- **Email verification** is required. Unverified accounts cannot enter the workspace.
- **Persistent session:** refreshing the browser keeps a valid user signed in. Sign-out blocks private pages.
- **Dashboard** (`/dashboard`) with a welcome message, note totals, notes added this week, the latest note and recent notes.
- **My Notes** (`/notes`): create, read (flip the card), edit and delete notes, search them, and shuffle the deck.
- **Navigation:** the active page is highlighted, the current email is shown, and there is a sign-out button.
- **Responsive layout** for phone and desktop widths, with clear success and error messages.
- **Not-found page** for unknown URLs.

## Routes

| Path | Access | Page |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login` | Public | Institutional login |
| `/register` | Public | Registration |
| `/dashboard` | Verified `@ac.bd` users | Overview |
| `/notes` | Verified `@ac.bd` users | My Notes |
| `*` | Public | Not-found page |

## Tech stack

| Area | Choice |
| --- | --- |
| Build | Vite 6 and React 19 |
| Routing | React Router 7 |
| UI | Tailwind CSS v4, ShadCN-style components (Button, Card, Input, Textarea, Dialog, Alert, Badge, Progress), `components.json` included |
| Icons | lucide-react |
| Backend | Firebase Authentication (email/password, Google) and Cloud Firestore |
| Hosting | Firebase Hosting (SPA rewrite in `firebase.json`) |

## Project structure

```
src/
  main.jsx                       Entry point: router and auth provider
  App.jsx                        Route table and protected area
  index.css                      Theme tokens and index-card styles
  context/AuthContext.jsx        Auth state, register, login, Google sign-in, logout
  routes/ProtectedRoute.jsx      Blocks private pages unless the user is verified and @ac.bd
  hooks/useNotes.js              Live listener for the signed-in user's notes
  lib/
    firebase.js                  Firebase setup from environment variables
    institutional.js             Domain and verification rules, friendly error messages
    notes.js                     Validation and Firestore create, read, update and delete
    utils.js                     Class-name helper
  components/                    NoteForm, NoteItem (flip card), AuthShell, FormField, SummaryCard, Logo, layout/, ui/
  pages/                         Home, Login, Register, Dashboard, Notes, NotFound
firestore.rules                  Security rules for the notes collection
firebase.json                    Hosting configuration with SPA rewrite
.firebaserc                      Firebase project selection (change to your project)
.env.example                     Placeholder environment variables
```

## Installation

Requirements: Node.js 20 or newer and npm.

```bash
npm install
cp .env.example .env          # Windows: copy .env.example .env
# Edit .env and add your Firebase Web App values (see below)
npm run dev                   # open http://localhost:5173
```

## Environment variables

Copy `.env.example` to `.env`. Then replace each placeholder with the value from **Firebase console → Project settings → Your apps → Web app → SDK setup and configuration**.

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

- Vite reads `VITE_` variables when it starts and when it builds. Restart `npm run dev` after editing `.env`.
- `.env` is listed in `.gitignore`. Do not commit it or include it in the submitted ZIP. Only `.env.example` is shared.
- Firebase web configuration is not a secret. Security comes from Firestore rules and Authentication settings, so the rules below must be published.

## Firebase configuration

1. **Create or open a project** in the Firebase console.
2. **Register a Web app** and copy its configuration into `.env`.
3. **Authentication → Sign-in method:** enable **Email/Password**. Enable **Google** if you want Google sign-in.
4. **Authentication → Templates:** check the email verification template and sender name.
5. **Authentication → Settings → Authorized domains:** keep `localhost` and add your Firebase Hosting domain (`<project-id>.web.app` and `<project-id>.firebaseapp.com`).
6. **Firestore Database → Create database.** Choose production mode and a region.
7. **Firestore → Rules:** paste the contents of `firestore.rules` and click **Publish**.

Do not use open test-mode rules for the deployed application.

## Firestore data model

Collection: **`notes`** (the only collection used)

| Field | Type | Set by |
| --- | --- | --- |
| `title` | string (1–120 characters) | user |
| `content` | string (1–2000 characters) | user |
| `userId` | string (Firebase Auth UID) | app, from the signed-in user |
| `createdAt` | timestamp | `serverTimestamp()` |

## Firestore security rules

`firestore.rules` allows access only when all of these are true:

- the request is authenticated,
- `email_verified` is `true`,
- the email ends in `@ac.bd` (subdomains such as `@iiuc.ac.bd` are allowed; lookalikes such as `@ac-bd.com` are not),
- for existing notes, `userId` equals the caller's UID.

Creates must set `userId` to the caller and `createdAt` to the server time. Updates cannot change `userId` or `createdAt`, and documents must have exactly the four fields above. Every other path is denied.

## Deployment (Firebase Hosting)

```bash
npm install -g firebase-tools
firebase login
firebase use --add            # choose your project; this updates .firebaserc
npm run build                 # creates dist/ with the .env values built in
firebase deploy --only hosting,firestore:rules
```

The rewrite in `firebase.json` sends every path to `index.html`. This means `/dashboard` and `/notes` still open when typed directly or after a refresh.

If you already ran `firebase init hosting` for the Week 14 portal, the same configuration applies. Use the existing project and `firebase deploy --only hosting`.

## Testing checklist (run on the deployed site)

- [ ] Register with a Gmail or `.edu` address: rejected with a clear message.
- [ ] Register with a valid `.ac.bd` address: verification email arrives.
- [ ] Sign in before verifying: blocked, and a new verification link is sent.
- [ ] After verifying, sign in: reaches `/dashboard`.
- [ ] Refresh `/dashboard` and `/notes`: still signed in.
- [ ] Open `/notes` while signed out: redirected to `/login`.
- [ ] Add, read (flip), edit and delete a note. Check the note in Firestore → Data → `notes`.
- [ ] Google sign-in with a non-`.ac.bd` account: rejected and signed out.
- [ ] Sign out, then press Back: private pages are not shown.
- [ ] An unknown URL shows the not-found page.
- [ ] Layout works at phone width (no horizontal scrolling) and desktop width.

## Known limitations

- Notes are sorted in the browser to avoid a composite Firestore index.
- Domain checks confirm an institutional address, not that the person is currently enrolled. Stronger identity checks would need an approved account process.

## Credits

Extends `w14_c3c4_secure_portal_upgraded` from the CSE-2340 course repository. The earlier Firebase Authentication, Google sign-in, `.ac.bd` checks and Firestore rules are kept and extended.
