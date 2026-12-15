import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthShell from '@/components/AuthShell.jsx'
import FormField from '@/components/FormField.jsx'
import { Alert } from '@/components/ui/alert.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { useAuth } from '@/context/AuthContext.jsx'
import { authErrorMessage, DOMAIN_HELP, isInstitutionalEmail, isWorkspaceUser, normaliseEmail } from '@/lib/institutional.js'

export default function Register() {
  const { user, loading, register, loginWithGoogle } = useAuth()

  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')

  if (!loading && isWorkspaceUser(user)) return <Navigate to="/dashboard" replace />

  function handleChange(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!isInstitutionalEmail(form.email)) {
      setError(DOMAIN_HELP)
      return
    }
    if (form.password.length < 6) {
      setError('Your password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('The two passwords do not match.')
      return
    }

    await run(async () => {
      await register(form.email, form.password)
      setSentTo(normaliseEmail(form.email))
    })
  }

  if (sentTo) {
    return (
      <AuthShell title="Check your inbox" description="One more step before you can enter the workspace.">
        <Alert variant="success">
          We sent a verification link to <strong className="font-semibold">{sentTo}</strong>. Open it, then come back
          to sign in.
        </Alert>
        <Button asChild size="lg" className="mt-6 w-full">
          <Link to="/login">Go to sign in</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Create your account" description="Use your institutional email. We will send a verification link.">
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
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
            value={form.email}
            onChange={handleChange('email')}
          />
        </FormField>

        <FormField id="password" label="Password" hint="6+ characters">
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange('password')}
          />
        </FormField>

        <FormField id="confirm" label="Confirm password">
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={handleChange('confirm')}
          />
        </FormField>

        <Button type="submit" size="lg" disabled={busy || loading} className="w-full">
          {busy ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
