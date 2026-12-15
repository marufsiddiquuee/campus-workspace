import { Link } from 'react-router-dom'
import Logo from '@/components/Logo.jsx'
import { Card } from '@/components/ui/card.jsx'

const RULES = [
  'Only .ac.bd institutional addresses',
  'Email verification before entry',
  'Every note tied to your own account',
]

export default function AuthShell({ title, description, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo className="size-9" />
          <span className="font-display text-lg font-semibold">Campus Workspace</span>
        </Link>

        <div className="max-w-md">
          <p className="font-display text-4xl leading-tight">Your study notes, kept to yourself.</p>
          <ul className="mt-8 grid gap-3 text-sm text-primary-foreground/80">
            {RULES.map((rule) => (
              <li key={rule} className="flex items-center gap-3">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                {rule}
              </li>
            ))}
          </ul>
        </div>

        <p className="font-mono text-xs text-primary-foreground/50">CSE-2340 · MP5 and MP6</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md animate-rise">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Logo className="size-8" />
            <span className="font-display text-lg font-semibold">Campus Workspace</span>
          </Link>

          <Card className="p-7 sm:p-9">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
            <div className="mt-7">{children}</div>
          </Card>
        </div>
      </main>
    </div>
  )
}
