# AI-Assisted Development Log

**Mini Project 5–6: Campus Workspace**
**Student:** Md. Maruf Siddique (C253085)
**Course:** CSE-2340 Software Development I

## 1. Task understanding

The brief asks me to extend the React Secure Login Portal and Notes project from Week 14 into a Campus Workspace.

- **MP5:** a React single-page application built with Vite and React Router, with reusable components, props and state, at least three ShadCN/ui components, and a deployed site where every route works.
- **MP6:** Firebase Authentication, so that only verified `@ac.bd` users can open `/dashboard` and `/notes`, plus one Firestore collection, `notes`, with `title`, `content`, `userId` and `createdAt`, protected by security rules.

## 2. AI assistance used

I used Claude (Anthropic) during development. It helped me to:

- plan the file structure and route layout,
- generate the first draft of most source files, the Firestore rules and the README,
- debug the deployment and Firebase setup by reading the error messages I sent.

I reviewed the generated code against the brief, tested it on the deployed site, and changed it where it did not match. I have not submitted code that I cannot explain.

## 3. Implementation decisions

- **Base project:** I kept the Week 14 portal's Firebase setup and Google sign-in, and built the new app in its own folder, as the brief requires.
- **Notes fields:** The first draft stored extra `course` and `status` fields. I removed them after rereading the brief, which specifies exactly four fields. The flip, search and shuffle features remain.
- **Domain rule:** The `@ac.bd` check runs in the sign-in forms, in the Google sign-in flow and in the Firestore rules, so it is enforced in more than one place.
- **Session handling:** A listener checks restored sessions. Registration, email sign-in and Google sign-in hold the listener while they run, so the verification email is sent before the account is signed out.
- **Hosting:** I deployed on Vercel from GitHub. `vercel.json` rewrites every path to `index.html`, so refreshing `/notes` does not return a 404. The six Firebase values are set in Vercel's environment settings.
- **Secrets:** Firebase values live in `.env` locally and in Vercel's settings. `.env` is excluded from GitHub and from the submitted ZIP.

## 4. Testing performed

Tested on the deployed site, https://campus-workspace-ks5a.vercel.app:

- [✓] Registration with a `.ac.bd` address, and the verification email
- [✓] Sign-in blocked before verification
- [✓] Sign-in after verification, landing on `/dashboard`
- [✓] Refresh keeps the session on `/dashboard` and `/notes`
- [✓] Note create, flip, edit and delete
- [✓] Notes appear in Firestore under `notes` with the four fields
- [✓] Sign-out, then `/notes` redirects to `/login`
- [✓] Google sign-in with a non-`.ac.bd` account is rejected
- [✓] Google sign-in with a `.ac.bd` account succeeds
- [✓] Layout checked at phone and desktop widths

## 5. Error investigated and fixed

**Problem:** After signing in with the email form, the page showed "This sign-in method is not enabled in the Firebase console yet." Pressing the Google button showed the same message.

**Investigation:** The message is Firebase's `auth/operation-not-allowed` error, which means the sign-in method used is not enabled. I checked the Sign-in method page in the Firebase console. Email/Password was enabled. The Google provider was still at "Configure provider (Step 2 of 2)" and had never been saved, because its Support email field was empty.

**Fix:** I selected a support email for Google, saved the provider and confirmed that the provider list showed Google as Enabled. Google sign-in then accepted a `.ac.bd` account and rejected a Gmail account.

**Lesson:** Firebase needs each sign-in provider to be fully saved, not just switched on. Firebase's error messages name the problem, so reading them carefully saves time.

## 6. Personal reflection

What I learned about authentication and security:

Before this project, I thought checking the user's email in the login and registration forms was enough to keep an application secure. Now I understand that frontend validation alone cannot provide proper security. Firebase Authentication and Firestore Security Rules are essential because they ensure that only verified institutional users can access the workspace and that each user can only manage their own notes. I also learned the importance of protecting private routes and keeping sensitive configuration files out of public repositories.

What surprised me:

I didn't expect authentication and database security to be so closely connected. Even after implementing login and registration, additional checks were necessary to ensure that unverified users could not access private pages or Firestore data. I was also surprised by how important Firestore Security Rules are in preventing users from accessing other users' information.

What I'd do differently:

Next time, I would read the complete project requirements more carefully before starting development. I would also test each feature individually instead of waiting until the application was almost complete. In particular, I would test authentication, email verification, database operations and protected routes on the live website throughout development to identify problems earlier.

How the AI helped and where it fell short:

AI helped me understand React concepts, Firebase integration, authentication logic and Firestore Security Rules. It also helped me identify potential errors, organize components and improve the overall application structure. However, some AI-generated suggestions needed adjustments to match the exact assignment requirements, particularly the requirement to extend the previously developed Secure Login Portal and Notes application rather than create an unrelated application. I had to review the assignment, compare the suggestions with its requirements, modify the implementation and verify the functionality myself.

Overall, I learned that AI is a useful development assistant, but understanding, reviewing and testing the code myself is essential.
