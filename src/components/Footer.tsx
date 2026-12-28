import { Link } from "react-router-dom"
import { Mail } from "lucide-react"

const Footer = () => {
  return (
    <footer className="mt-auto bg-brand-deep text-white">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-4">
        <div>
          <div className="mb-4 inline-flex rounded-lg bg-white px-3 py-2">
            <img src="/logo.svg" alt="United P&I" className="h-10 w-auto" />
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            Protection and indemnity cover for vessels, crew, and maritime operations.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/services" className="hover:text-white">Services</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link to="/verify-certificate" className="hover:text-white">Verify Certificate</Link></li>
            <li><Link to="/login" className="hover:text-white">Admin</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Contact</h3>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <Mail size={16} />
              <a href="mailto:info@unitedpandi.org" className="hover:text-white">info@unitedpandi.org</a>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} />
              <a href="mailto:claim@unitedpandi.org" className="hover:text-white">claim@unitedpandi.org</a>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} />
              <a href="mailto:apply@unitedpandi.org" className="hover:text-white">apply@unitedpandi.org</a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Offices</h3>
          <p className="text-sm leading-relaxed text-slate-300">Hong Kong · Singapore</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-shell py-5 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} United P&I. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
