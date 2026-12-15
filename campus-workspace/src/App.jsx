import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout.jsx'
import ProtectedRoute from '@/routes/ProtectedRoute.jsx'
import Home from '@/pages/Home.jsx'
import Login from '@/pages/Login.jsx'
import Register from '@/pages/Register.jsx'
import Dashboard from '@/pages/Dashboard.jsx'
import Notes from '@/pages/Notes.jsx'
import NotFound from '@/pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Private area: verified @ac.bd users only. */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notes" element={<Notes />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
