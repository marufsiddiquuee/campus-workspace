# Campus Workspace (MP5 and MP6)

**CSE-2340 Software Development I · Mini Project 5–6**
Student: Md. Maruf Siddique (C253085)

- **Live site:** https://campus-workspace-ks5a.vercel.app
- **Source code:** https://github.com/marufsiddiquuee/campus-workspace
- **AI-assisted development log:** [`AI_DEVELOPMENT_LOG.md`](AI_DEVELOPMENT_LOG.md)

Campus Workspace extends the Secure Login Portal and Notes project from Week 14. It is a React single-page application backed by Firebase Authentication and Cloud Firestore. Students sign in with an institutional `@ac.bd` email, verify it, and keep private notes. Each note can be flipped like an index card to test recall.

> **Note on folders:** the application lives in the `campus-workspace/` folder, which holds `package.json`, `src/`, and the Firebase files. All commands below run inside that folder.

## Features

- Landing page with sign-in and registration links.
- Registration and sign-in restricted to `@ac.bd` addresses, including subdomains such as `student@iiuc.ac.bd`.
- Email verification is required before private pages open.
- Optional Google sign-in with the same domain and verification checks.
- Session persists across page refreshes. Sign-out blocks private pages.
- Dashboard with a welcome message, note totals, notes added this week, the latest note and recent notes.
- My Notes page: create, read (flip the card), edit, delete, search and shuffle.
- Navigation with the active page highlighted, the signed-in email shown, and a sign-out button.
- Responsive layout for phone and desktop screens, with clear success and error messages.
- Not-found page for unknown addresses.

## Routes

| Path | Access | Page |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login` | Public | Institutional sign-in |
| `/register` | Public | Registration |
| `/dashboard` | Verified `@ac.bd` users | Overview |
| `/notes` | Verified `@ac.bd` users | My Notes |
| `*` | Public | Not-found page |

## Tech stack

| Area | Choice |
| --- | --- |
| Build | Vite 6, React 19 |
| Routing | React Router 7 |
| UI | Tailwind CSS v4 and ShadCN-style components (Button, Card, Input, Textarea, Dialog, Alert, Badge, Progress), configured with `components.json` |
| Icons | lucide-react |
| Backend | Firebase Authentication (email/password and Google) and Cloud Firestore |
| Hosting | Vercel, with a SPA rewrite in `vercel.json` |

## Project structure

```
campus-workspace/
  src/
    main.jsx, App.jsx, index.css
    context/AuthContext.jsx      Sign-in, registration, Google sign-in, sign-out
    routes/ProtectedRoute.jsx    Blocks private pages unless the user is verified and @ac.bd
    hooks/useNotes.js            Live listener for the signed-in user's notes
    lib/
      firebase.js                Firebase setup from environment variables
      institutional.js           Domain and verification rules, friendly error messages
      notes.js                   Validation and Firestore create, read, update and delete
    components/                  NoteForm, NoteItem (flip card), AuthShell, layout, ui
    pages/                       Home, Login, Register, Dashboard, Notes, NotFound
  firestore.rules                Security rules for the notes collection
  vercel.json                    Rewrites every path to index.html
  firebase.json                  Firebase configuration for the rules
  .env.example                   Placeholder environment variables
```

## Installation

Requirements: Node.js 20 or newer.

```bash
cd campus-workspace
npm install
cp .env.example .env          # Windows: copy .env.example .env
npm run dev                   # open http://localhost:5173
```

## Environment variables

Copy `.env.example` to `.env` and replace each placeholder with the values from **Firebase console → Project settings → Your apps → Web app → Config**:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

- Vite reads these values at build time, so restart `npm run dev` after editing `.env`.
- `.env` is listed in `.gitignore`. Do not commit it or include it in a submitted ZIP.

## Firebase configuration

1. Create a project in the Firebase console and register a **Web app**.
2. **Authentication → Sign-in method:** enable **Email/Password**. Enable **Google** if you want Google sign-in, and choose a support email.
3. **Firestore Database:** create a database in production mode.
4. **Firestore → Rules:** paste the contents of `campus-workspace/firestore.rules` and click **Publish**.
5. **Authentication → Settings → Authorized domains:** keep `localhost` and add the Vercel hostname, without `https://`.

## Firestore data model

Collection: **`notes`** (the only collection used)

| Field | Type | Set by |
| --- | --- | --- |
| `title` | string, 1–120 characters | user |
| `content` | string, 1–2000 characters | user |
| `userId` | string, Firebase Authentication UID | app, from the signed-in user |
| `createdAt` | timestamp | `serverTimestamp()` |

## Firestore security rules

The rules allow reads, updates and deletes only when all of these are true:

- the request is authenticated,
- `email_verified` is `true`,
- the email ends in `@ac.bd` (subdomains allowed),
- the document's `userId` matches the caller's UID.

Creates must set `userId` to the caller and `createdAt` to the server time. Updates cannot change `userId` or `createdAt`, and each note must have exactly the four fields above. All other paths are denied.

## Deployment (Vercel)

1. Push this repository to GitHub.
2. In Vercel, click **Add New → Project** and import the repository.
3. Set **Root Directory** to `campus-workspace`.
4. Add the six `VITE_FIREBASE_*` variables under **Settings → Environment Variables**.
5. Click **Deploy**.
6. Turn off **Deployment Protection → Require Log In** for production, so visitors can open the site.
7. Add the Vercel hostname under **Firebase Authentication → Settings → Authorized domains**.
8. Publish `firestore.rules` in the Firebase console, as described above.

If you change environment variables later, redeploy with build cache turned off.

## Testing checklist (run on the deployed site)

- [ ] Register with a non-`.ac.bd` address: rejected with a clear message.
- [ ] Register with a `.ac.bd` address: verification email arrives.
- [ ] Sign in before verifying: blocked, and a new verification link is sent.
- [ ] After verifying, sign in: reaches `/dashboard`.
- [ ] Refresh `/dashboard` and `/notes`: still signed in.
- [ ] Open `/notes` while signed out: redirected to `/login`.
- [ ] Add, flip, edit and delete a note. Confirm the note in Firestore under `notes`.
- [ ] Google sign-in with a non-`.ac.bd` account: rejected and signed out.
- [ ] Google sign-in with a `.ac.bd` account: succeeds.
- [ ] Sign out, then press Back: private pages are not shown.
- [ ] Unknown URL shows the not-found page.
- [ ] Layout works at phone width and desktop width.

## Known limitations

- Notes are sorted in the browser, so no composite Firestore index is needed.
- A domain check confirms an institutional address, not current enrolment.
- Firebase Authentication can still create accounts with other email addresses when called directly. Those accounts cannot read or write notes, and they can be removed in **Authentication → Users**. Blocking them at creation requires Firebase Blocking Functions, which need the paid Blaze plan.

## Credits

Extends the Week 14 Secure Login Portal (`w14_c3c4_secure_portal_upgraded`) from the CSE-2340 course repository. Firebase setup, Google sign-in, domain checks and the Firestore rules come from that project and have been extended.
