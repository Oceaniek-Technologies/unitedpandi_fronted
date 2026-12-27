import { Link } from "react-router-dom"
import { ClipboardCheck, FileSearch, LifeBuoy, Shield, Ship, Users } from "lucide-react"

const services = [
  {
    icon: Ship,
    title: "Vessel insurance",
    description: "Cover for hull, machinery, and operational risks for ships of all sizes.",
  },
  {
    icon: Users,
    title: "Crew protection",
    description: "Medical, injury, and liability support for officers and crew on board.",
  },
  {
    icon: Shield,
    title: "Liability cover",
    description: "Protection against third-party claims arising from maritime operations.",
  },
  {
    icon: FileSearch,
    title: "Document verification",
    description: "Public lookup for certificates of competency, seaman records, and vessel certificates.",
  },
  {
    icon: LifeBuoy,
    title: "Claims handling",
    description: "A dedicated claims desk for incident reports, surveys, and supporting documents.",
  },
  {
    icon: ClipboardCheck,
    title: "Applications",
    description: "Guidance for new cover, renewals, and the documents needed to place a risk.",
  },
]

const ServicesPage = () => {
  return (
    <div>
      <section className="bg-brand-deep py-16 text-white">
        <div className="page-shell">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/70">Services</p>
          <h1 className="mt-2 text-4xl font-bold">Maritime cover and support</h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            United P&I provides insurance, verification, and claims support for shipowners and operators.
          </p>
        </div>
      </section>

      <section className="page-shell py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy/10 text-brand-navy">
                <service.icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-brand-deep">{service.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.description}</p>
            </article>
          ))}
        </div>
        <div className="mt-10">
          <Link
            to="/contact"
            className="inline-flex rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-[#b01c21]"
          >
            Talk to our team
          </Link>
        </div>
      </section>
    </div>
  )
}

export default ServicesPage
