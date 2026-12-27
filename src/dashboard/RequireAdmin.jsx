import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { useSelector } from "react-redux"
import toast from "react-hot-toast"
import LoadingSpinner from "../components/LoadingSpinner"
import { ensureAccessToken, redirectToLogin } from "../utils/session.js"

/**
 * Keeps the dashboard for logged-in admins only.
 * The API also enforces this (protect + admin middleware); this guard only avoids showing an empty shell.
 */
export default function RequireAdmin({ children }) {
  const user = useSelector((state) => state.auth.user)
  const [ready, setReady] = useState(false)
  const isAdmin = Boolean(user?.isAdmin)

  useEffect(() => {
    if (!isAdmin) return undefined
    let cancelled = false
    ensureAccessToken().then((ok) => {
      if (cancelled) return
      if (ok) setReady(true)
      else redirectToLogin()
    })
    return () => {
      cancelled = true
    }
  }, [isAdmin])

  useEffect(() => {
    if (user && !isAdmin) toast.error("Admin access is required for the dashboard.", { id: "dashboard-not-admin" })
  }, [user, isAdmin])

  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />

  if (!ready) {
    return <LoadingSpinner />
  }

  return children
}
