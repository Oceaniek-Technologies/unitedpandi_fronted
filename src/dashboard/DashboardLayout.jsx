import { useEffect, useRef, useState } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import {
  ChevronDown,
  ExternalLink,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  ScanSearch,
  Search,
  ShieldCheck,
  UserCircle,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { logoutUser } from "../store/authSlice"

const COLLAPSE_KEY = "dashboard-sidebar-collapsed"

function NavItem({ to, end, icon, label, title, collapsed, onNavigate }) {
  const Icon = icon
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      title={collapsed ? title || label : undefined}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center rounded-lg text-sm font-medium transition-colors",
          collapsed ? "mx-auto h-10 w-10 justify-center" : "gap-3 px-3 py-2.5",
          isActive ? "bg-blue-600/10 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed && <span className="absolute inset-y-1.5 left-0 w-1 rounded-r-full bg-blue-600" />}
          <Icon className={cn("h-[18px] w-[18px] shrink-0", isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600")} />
          {!collapsed && <span className="truncate">{label}</span>}
        </>
      )}
    </NavLink>
  )
}

function SectionLabel({ children, collapsed }) {
  if (collapsed) return <div className="mx-auto my-2 h-px w-8 bg-slate-200" />
  return <p className="mb-1.5 mt-5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{children}</p>
}

function ProfileMenu({ user, initials, onSignOut }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative ml-auto shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 text-left shadow-sm transition",
          "hover:border-slate-300 hover:bg-slate-50",
          open && "border-blue-200 bg-blue-50/60 ring-2 ring-blue-500/15",
        )}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-xs font-semibold tracking-wide text-white shadow-sm ring-2 ring-white">
          {initials}
        </span>
        <span className="hidden min-w-0 leading-tight sm:block">
          <span className="block max-w-[140px] truncate text-sm font-semibold text-slate-900">{user?.name || "Admin"}</span>
          <span className="block text-[11px] font-medium text-slate-500">Administrator</span>
        </span>
        <ChevronDown className={cn("hidden h-4 w-4 text-slate-400 transition sm:block", open && "rotate-180 text-slate-600")} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-200/70"
        >
          <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-3">
            <p className="truncate text-sm font-semibold text-slate-900">{user?.name || "Admin"}</p>
            <p className="mt-0.5 truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <div className="p-1.5">
            <Link
              to="/dashboard/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <UserCircle className="h-4 w-4 text-slate-400" />
              View profile
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onSignOut()
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Sidebar({ collapsed = false, onNavigate, onSignOut, onToggleCollapsed, showCollapseToggle = false }) {
  const common = { collapsed, onNavigate }

  return (
    <div className="flex h-full flex-col bg-white">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-slate-100",
          collapsed ? "justify-center px-2" : "gap-2 px-4",
        )}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Open sidebar"
            title="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : (
          <>
            <Link
              to="/"
              title="Go to website"
              aria-label="Go to website"
              className="rounded-lg p-1 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            >
              <img src="/logo.svg" alt="United P&I" className="h-9 w-auto" />
            </Link>
            {showCollapseToggle && (
              <button
                type="button"
                onClick={onToggleCollapsed}
                className="ml-auto rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="h-5 w-5" />
              </button>
            )}
          </>
        )}
      </div>

      <nav className={cn("flex-1 space-y-1 overflow-y-auto py-4", collapsed ? "px-2" : "px-3")} aria-label="Dashboard">
        <NavItem to="/dashboard" end icon={LayoutDashboard} label="Overview" {...common} />

        <SectionLabel collapsed={collapsed}>Ship insurance</SectionLabel>
        <NavItem to="/dashboard/certificates" icon={ShieldCheck} label="Certificates" {...common} />
        <NavItem to="/dashboard/verification-activity" icon={ScanSearch} label="Verification activity" {...common} />
        <NavItem to="/dashboard/certificate-history" icon={History} label="Change history" {...common} />

        <SectionLabel collapsed={collapsed}>Inbox</SectionLabel>
        <NavItem to="/dashboard/contacts" icon={Mail} label="Contact messages" {...common} />

        <SectionLabel collapsed={collapsed}>Account</SectionLabel>
        <NavItem to="/dashboard/profile" icon={UserCircle} label="Profile" {...common} />
      </nav>

      <div className={cn("shrink-0 space-y-1 border-t border-slate-100 py-3", collapsed ? "px-2" : "px-3")}>
        <Link
          to="/"
          title={collapsed ? "View website" : undefined}
          className={cn(
            "flex items-center rounded-lg text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900",
            collapsed ? "mx-auto h-10 w-10 justify-center" : "gap-3 px-3 py-2.5",
          )}
        >
          <ExternalLink className="h-[18px] w-[18px] shrink-0 text-slate-400" />
          {!collapsed && "View website"}
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          title={collapsed ? "Sign out" : undefined}
          className={cn(
            "flex items-center rounded-lg text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600",
            collapsed ? "mx-auto h-10 w-10 justify-center" : "w-full gap-3 px-3 py-2.5",
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && "Sign out"}
        </button>
      </div>
    </div>
  )
}

export default function DashboardLayout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useSelector((state) => state.auth.user)

  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1")
  const [search, setSearch] = useState("")
  // Close the mobile drawer whenever the page changes, and start every page at the top.
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [menuOpen])

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      localStorage.setItem(COLLAPSE_KEY, prev ? "0" : "1")
      return !prev
    })
  }

  const submitSearch = (event) => {
    event.preventDefault()
    const q = search.trim()
    navigate(q ? `/dashboard/certificates?q=${encodeURIComponent(q)}` : "/dashboard/certificates")
    setSearch("")
  }

  const signOut = async () => {
    await dispatch(logoutUser())
    navigate("/login", { replace: true })
  }

  const initials = (user?.name || "A")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("")

  return (
    <div className="font-afacad min-h-screen bg-slate-50 text-slate-900 antialiased">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200 transition-[width] duration-200 lg:block",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        <Sidebar
          collapsed={collapsed}
          onSignOut={signOut}
          onToggleCollapsed={toggleCollapsed}
          showCollapseToggle
        />
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setMenuOpen(false)} onSignOut={signOut} />
          </aside>
        </div>
      )}

      <div className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-[76px]" : "lg:pl-64")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="hidden rounded bg-slate-900 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white lg:inline-flex">
            Admin
          </span>

          <form onSubmit={submitSearch} className="relative max-w-xl flex-1" role="search">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search certificates..."
              aria-label="Search certificates"
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </form>

          <ProfileMenu user={user} initials={initials} onSignOut={signOut} />
        </header>

        <main className="w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
