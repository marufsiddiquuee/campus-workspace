import { Link } from 'react-router-dom'
import { ArrowRight, Lock, MailCheck, Shuffle } from 'lucide-react'
import Logo from '@/components/Logo.jsx'
import { Button } from '@/components/ui/button.jsx'
import { useAuth } from '@/context/AuthContext.jsx'
import { isWorkspaceUser } from '@/lib/institutional.js'

const FEATURES = [
  {
    icon: MailCheck,
    title: 'Institutional sign-in',
    body: 'Only verified .ac.bd addresses can register or sign in. Unverified accounts are signed out.',
  },
  {
    icon: Lock,
    title: 'Private by design',
    body: 'Every note belongs to one account. Firestore rules block reads and writes from anyone else.',
  },
  {
    icon: Shuffle,
    title: 'Study your way',
    body: 'Flip notes to test yourself, search your notes and shuffle the deck before a review.',
  },
]

function StackedCards() {
  return (
    <div className="relative mx-auto hidden h-80 w-full max-w-sm sm:block" aria-hidden="true">
      <div className="absolute inset-x-8 top-4 h-64 rotate-[6deg] rounded-xl border border-border bg-secondary shadow-sm" />
      <div className="ruled-paper absolute inset-x-4 top-2 h-64 -rotate-[3deg] rounded-xl border border-border p-6 pl-14 shadow-md">
        <p className="font-mono text-xs text-muted-foreground">Note</p>
        <p className="mt-4 font-display text-2xl leading-snug">What does a closure capture?</p>
      </div>
      <div className="ruled-paper absolute inset-0 rotate-[-1deg] rounded-xl border border-border p-6 pl-14 shadow-lg">
        <p className="font-mono text-xs tracking-widest text-accent uppercase">Content</p>
        <p className="mt-4 text-[0.95rem] leading-[1.7rem]">
          The variables from its enclosing scope, kept alive for as long as the function exists.
        </p>
      </div>
    </div>
  )
}

export default function Home() {
  const { user, loading } = useAuth()
  const signedIn = !loading && isWorkspaceUser(user)

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo className="size-8" />
          <span className="font-display text-lg font-semibold tracking-tight">Campus Workspace</span>
        </Link>
        <nav className="flex items-center gap-2" aria-label="Account">
          {signedIn ? (
            <Button asChild size="sm">
              <Link to="/dashboard">Open workspace</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Create account</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-20">
          <div className="animate-rise">
            <p className="mb-5 font-mono text-xs tracking-[0.2em] text-accent uppercase">
              For institutional users
            </p>
            <h1 className="text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
              A quiet, private place for your study notes.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Campus Workspace gives students with an institutional email a private space to write, revise and
              review their notes. Sign in, and your notes are always there when you come back.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {signedIn ? (
                <Button asChild variant="accent" size="lg">
                  <Link to="/dashboard">
                    Go to your workspace <ArrowRight />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="accent" size="lg">
                    <Link to="/register">
                      Create your account <ArrowRight />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/login">I already have one</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          <StackedCards />
        </section>

        <section className="border-t border-border bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title}>
                <span className="grid size-10 place-items-center rounded-lg bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-xl font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-xs text-muted-foreground sm:px-8">
        CSE-2340 Software Development I · MP5 and MP6
      </footer>
    </div>
  )
}
