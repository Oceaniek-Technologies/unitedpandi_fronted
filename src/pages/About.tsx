import { Link } from "react-router-dom"
import { Anchor, ClipboardCheck, Ship, Users } from "lucide-react"

const solutions = [
  {
    icon: Ship,
    title: "Vessel coverage",
    text: "Hull, machinery, and operational protection for ships of all sizes.",
  },
  {
    icon: Users,
    title: "Crew protection",
    text: "Medical, injury, and liability support for officers and crew on board.",
  },
  {
    icon: ClipboardCheck,
    title: "Equipment cover",
    text: "Specialized cover for machinery, components, and technical equipment.",
  },
]

const About = () => {
  return (
    <div>
      <section className="bg-brand-deep py-16 text-white">
        <div className="page-shell">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/70">About Us</p>
          <h1 className="mt-2 text-4xl font-bold">Protection and indemnity for working fleets</h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            United P&I insures vessels, crew, and maritime operations with practical cover and responsive claims support.
          </p>
        </div>
      </section>

      <section className="page-shell grid gap-8 py-16 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy/10 text-brand-navy">
            <Ship className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold text-brand-deep">Who we are</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            United P&I specializes in maritime insurance for shipowners and operators. We cover vessels, crew, and the
            equipment that keeps ships trading, with a focus on clear communication and dependable claims handling.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red">
            <Anchor className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold text-brand-deep">Our commitment</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            We support the maritime industry with swift, reliable service. From placing cover to handling a claim, our
            team works with operators in Hong Kong and Singapore to keep vessels, people, and cargo protected.
          </p>
        </article>
      </section>

      <section className="bg-white py-16">
        <div className="page-shell">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">Coverage</p>
          <h2 className="mt-2 text-3xl font-bold text-brand-deep">Insurance solutions</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {solutions.map((item) => (
              <article key={item.title} className="rounded-2xl border border-slate-200 bg-brand-mist p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand-navy shadow-sm">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-brand-deep">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-deep py-16 text-white">
        <div className="page-shell max-w-3xl">
          <h2 className="text-3xl font-bold">Need to submit a claim?</h2>
          <p className="mt-4 text-slate-300">
            Email claims with vessel details and supporting photos. For new cover, write to the applications desk.
          </p>
          <div className="mt-6 space-y-2 text-sm">
            <p>
              Claims:{" "}
              <a className="font-semibold text-white underline" href="mailto:claim@unitedpandi.org">
                claim@unitedpandi.org
              </a>
            </p>
            <p>
              Applications:{" "}
              <a className="font-semibold text-white underline" href="mailto:apply@unitedpandi.org">
                apply@unitedpandi.org
              </a>
            </p>
          </div>
          <Link
            to="/contact"
            className="mt-8 inline-flex rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-[#b01c21]"
          >
            Contact United P&I
          </Link>
        </div>
      </section>
    </div>
  )
}

export default About
