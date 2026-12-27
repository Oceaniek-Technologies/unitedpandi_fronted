import { Link } from "react-router-dom"
import { Anchor, FileSearch, Shield, Users } from "lucide-react"
import Hero from "../components/Hero"

const highlights = [
  {
    icon: Shield,
    title: "Vessel cover",
    text: "Hull, machinery, and liability protection for ships trading worldwide.",
  },
  {
    icon: Users,
    title: "Crew protection",
    text: "Medical, injury, and welfare support for the people who keep vessels moving.",
  },
  {
    icon: Anchor,
    title: "Claims support",
    text: "A clear path for claims, applications, and day-to-day operational questions.",
  },
]

const Home = () => {
  return (
    <div>
      <Hero />

      <section className="page-shell py-16">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">Why United P&I</p>
          <h2 className="mt-2 text-3xl font-bold text-brand-deep">Practical cover for working fleets</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((item) => (
            <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy/10 text-brand-navy">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-brand-deep">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="page-shell grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">Document registry</p>
            <h2 className="mt-2 text-3xl font-bold text-brand-deep">Verify certificates in seconds</h2>
            <p className="mt-4 text-slate-600">
              Search Certificates of Competency, seaman documents, special endorsements, and vessel certificates by name,
              certificate number, or IMO.
            </p>
            <Link
              to="/document-search"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-[#b01c21]"
            >
              <FileSearch className="h-4 w-4" />
              Open verification
            </Link>
          </div>
          <div className="rounded-2xl bg-brand-deep p-8 text-white">
            <h3 className="text-xl font-semibold">Need to file a claim?</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Email claims with vessel details and supporting photos. For new cover, write to the applications desk.
            </p>
            <div className="mt-6 space-y-2 text-sm">
              <p>
                Claims: <a className="font-semibold text-white underline" href="mailto:claim@unitedpandi.org">claim@unitedpandi.org</a>
              </p>
              <p>
                Applications: <a className="font-semibold text-white underline" href="mailto:apply@unitedpandi.org">apply@unitedpandi.org</a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
