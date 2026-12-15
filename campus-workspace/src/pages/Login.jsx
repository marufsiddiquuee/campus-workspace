import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '@/components/AuthShell.jsx'
import FormField from '@/components/FormField.jsx'
import { Alert } from '@/components/ui/alert.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { useAuth } from '@/context/AuthContext.jsx'
import { authErrorMessage, isWorkspaceUser } from '@/lib/institutional.js'
import { GoogleIcon } from '@/components/GoogleIcon.jsx'

export default function Login() {
  const { user, loading, login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const from = location.state?.from ?? '/dashboard'
  const notice =
    location.state?.reason === 'unverified' ? 'Verify your institutional email before entering the workspace.' : ''

  if (!loading && isWorkspaceUser(user)) return <Navigate to={from} replace />

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      await action()
      navigate(from, { replace: true })
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    run(() => login(email, password))
  }

  return (
    <AuthShell title="Welcome back" description="Sign in with your institutional email to open your workspace.">
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        {notice && <Alert variant="warning">{notice}</Alert>}
        {error && (
          <Alert variant="destructive" role="alert">
            {error}
          </Alert>
        )}

        <FormField id="email" label="Institutional email" hint="ends in .ac.bd">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@iiuc.ac.bd"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </FormField>

        <FormField id="password" label="Password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </FormField>

        <Button type="submit" size="lg" disabled={busy || loading} className="w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        OR
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button variant="outline" size="lg" className="w-full" disabled={busy || loading} onClick={() => run(loginWithGoogle)}>
        <GoogleIcon /> Continue with Google (.ac.bd only)
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{' '}
        <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
