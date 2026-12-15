import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext.jsx'
import { isWorkspaceUser } from '@/lib/institutional.js'

function SessionCheck() {
  return (
    <div className="grid min-h-screen place-items-center">
      <p className="animate-pulse font-mono text-sm text-muted-foreground">Checking your session…</p>
    </div>
  )
}

export default function ProtectedRoute() {
  const { user, loading, logout } = useAuth()
  const location = useLocation()
  const eligible = isWorkspaceUser(user)

  useEffect(() => {
    // A signed-in account that fails the checks (e.g. unverified) gets signed out.
    if (!loading && user && !eligible) logout()
  }, [loading, user, eligible, logout])

  if (loading) return <SessionCheck />

  if (!eligible) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, reason: user ? 'unverified' : 'signed-out' }}
      />
    )
  }

  return <Outlet />
}
