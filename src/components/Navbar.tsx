import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Menu, X } from "lucide-react"

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact" },
]

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname])

  const linkClass = (path: string) => {
    const active = location.pathname === path
    return `relative px-1 py-2 text-sm font-semibold transition-colors ${
      active ? "text-brand-navy" : "text-slate-600 hover:text-brand-deep"
    }`
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="h-1 bg-brand-red" />
      <div className="page-shell flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center" aria-label="United P&I home">
          <img src="/logo.svg" alt="United P&I" className="h-11 w-auto sm:h-12" />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <Link key={item.to} to={item.to} className={linkClass(item.to)}>
              {item.label}
              {location.pathname === item.to && (
                <span className="absolute inset-x-0 -bottom-[1.35rem] h-0.5 rounded-full bg-brand-red" />
              )}
            </Link>
          ))}
          <Link
            to="/document-search"
            className="rounded-lg bg-brand-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-deep"
          >
            Verify Documents
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="rounded-md p-2 text-brand-navy md:hidden"
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isMenuOpen && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="page-shell flex flex-col py-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-3 text-sm font-semibold ${
                  location.pathname === item.to ? "text-brand-navy" : "text-slate-700"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/document-search"
              className="mt-2 rounded-lg bg-brand-navy px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Verify Documents
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
