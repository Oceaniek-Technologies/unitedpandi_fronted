import { useState, useEffect } from "react"
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import toast from "react-hot-toast"
import { loginUser, clearError } from "../store/authSlice"
import { isTokenExpired } from "../utils/session.js"

const fieldClass =
  "block h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"

const LoginPage = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [sessionExpired] = useState(
    () => searchParams.get("reason") === "expired" || sessionStorage.getItem("auth-reason") === "expired",
  )

  useEffect(() => {
    sessionStorage.removeItem("auth-reason")
  }, [])
  const { user, isLoading, error } = useSelector((state) => state.auth)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (user && token && !isTokenExpired(token)) {
      navigate(user.isAdmin ? "/dashboard" : "/")
    }
  }, [user, navigate])

  useEffect(() => {
    return () => {
      if (error) dispatch(clearError())
    }
  }, [dispatch, error])

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const resultAction = await dispatch(loginUser({ email, password }))

      if (!loginUser.fulfilled.match(resultAction)) {
        toast.error(resultAction.payload || "Invalid credentials")
      }
    } catch {
      toast.error("Login failed. Please try again.")
    }
  }

  return (
    <div className="font-afacad relative flex min-h-screen flex-col bg-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.08),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-200/70 to-transparent" />

      <div className="relative flex items-center justify-between px-5 py-5 sm:px-8">
        <img src="/logo.svg" alt="United P&I" className="h-12 w-auto" />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to website
        </Link>
      </div>

      <main className="relative flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-8">
            <div className="mb-7 text-center">
              <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/25">
                <Lock className="h-5 w-5" />
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Admin sign in</h1>
              <p className="mt-1.5 text-sm text-slate-500">Enter your credentials to open the dashboard.</p>
            </div>

            {sessionExpired && (
              <div role="status" className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Your session expired. Please log in again.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${fieldClass} pr-3`}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${fieldClass} pr-11`}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              Forgot your password? Contact your system administrator.
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} United P&amp;I
          </p>
        </div>
      </main>
    </div>
  )
}

export default LoginPage
