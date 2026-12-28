import { useEffect, useRef, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Search } from "lucide-react"

const Hero = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const navigate = useNavigate()
  const [imoNumber, setImoNumber] = useState("")

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleEnded = () => {
      video.play().catch(() => undefined)
    }

    video.addEventListener("ended", handleEnded)
    video.play().catch(() => undefined)

    return () => {
      video.removeEventListener("ended", handleEnded)
    }
  }, [])

  const handleVesselSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedImo = imoNumber.trim()
    if (!trimmedImo) return

    window.open(
      `https://shiponearth.online/live-tracking?search=${encodeURIComponent(trimmedImo)}`,
      "_blank",
      "noopener,noreferrer",
    )
    setImoNumber("")
  }

  return (
    <section className="relative min-h-[78vh] overflow-hidden">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="/shipment.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-r from-brand-deep/90 via-brand-deep/80 to-brand-navy/50" />

      <div className="page-shell relative z-10 grid min-h-[78vh] items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="max-w-2xl text-white">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
            United Protection & Indemnity
          </p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
            Cover that stays with your vessel, crew, and cargo.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            United P&I supports shipowners and operators with practical insurance, certificate verification, and claims
            support across Hong Kong and Singapore.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/verify-certificate")}
              className="rounded-lg bg-brand-red px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#b01c21]"
            >
              Verify Certificate
            </button>
            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="rounded-lg border border-white/70 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-brand-deep"
            >
              Contact Us
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white p-5 shadow-2xl sm:p-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">Live tracking</p>
          <h2 className="mt-2 text-2xl font-bold text-brand-deep">Track your Vessel</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Enter an IMO number to open the live vessel position in a new tab.
          </p>
          <form onSubmit={handleVesselSearch} className="mt-5 space-y-3">
            <label className="block text-sm font-medium text-slate-700">
              IMO number
              <input
                type="text"
                inputMode="numeric"
                value={imoNumber}
                onChange={(e) => setImoNumber(e.target.value)}
                placeholder="Enter your IMO number"
                aria-label="IMO number"
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-brand-ink outline-none focus:border-brand-navy"
              />
            </label>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-navy px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Hero
