import { useNavigate, useOutletContext } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { LogOut, Mail, ShieldCheck, UserRound } from "lucide-react"
import { logoutUser } from "../../store/authSlice"
import { readTokenPayload } from "../../utils/session.js"
import { buttonDanger, PageHeader, Panel } from "../components/ui"
import { formatDate } from "../lib/format"

function Row({ icon, label, children }) {
  const Icon = icon
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-0.5 break-words text-sm text-slate-900">{children}</p>
      </div>
    </div>
  )
}

function sessionTime(token) {
  const exp = readTokenPayload(token || "")?.exp
  if (!exp) return "Unknown"
  return new Date(exp * 1000).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })
}

export default function ProfilePage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const { data } = useOutletContext()
  const admin = data?.currentAdmin || user

  const signOut = async () => {
    await dispatch(logoutUser())
    navigate("/login", { replace: true })
  }

  return (
    <>
      <PageHeader title="Profile" description="Your administrator account and current session." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Account">
          <div className="divide-y divide-slate-100">
            <Row icon={UserRound} label="Name">
              {admin?.name || "—"}
            </Row>
            <Row icon={Mail} label="Email">
              {admin?.email || "—"}
            </Row>
            <Row icon={ShieldCheck} label="Role">
              {admin?.isAdmin ? "Administrator" : "User"}
            </Row>
          </div>
        </Panel>

        <Panel title="Session" description="You stay signed in until the session below ends.">
          <div className="divide-y divide-slate-100">
            <Row icon={ShieldCheck} label="Current access token expires">
              {sessionTime(localStorage.getItem("token"))}
            </Row>
            <Row icon={ShieldCheck} label="Sign-in valid until">
              {localStorage.getItem("refreshToken")
                ? sessionTime(localStorage.getItem("refreshToken"))
                : `${formatDate(new Date())} (current token only)`}
            </Row>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            The access token renews automatically while the sign-in is valid. After that you will be asked to log in again.
          </p>
          <button type="button" onClick={signOut} className={`${buttonDanger} mt-5`}>
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </Panel>
      </div>
    </>
  )
}
