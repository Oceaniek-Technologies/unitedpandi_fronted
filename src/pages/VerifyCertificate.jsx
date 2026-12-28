import { useState } from "react"
import { AlertTriangle, Ban, CheckCircle2, Clock, HelpCircle, Info, Loader2, PauseCircle, Search, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import API_URL from "../content.js"
import { formatDay } from "../dashboard/lib/format"

const RESULTS = {
  Active: {
    icon: CheckCircle2,
    tone: "border-emerald-200 bg-emerald-50 text-emerald-800",
    text: "This certificate is in our records and is within its validity dates.",
  },
  "Not yet valid": {
    icon: Clock,
    tone: "border-amber-200 bg-amber-50 text-amber-800",
    text: "This certificate is in our records, but its insurance period has not started yet.",
  },
  Expired: {
    icon: Clock,
    tone: "border-red-200 bg-red-50 text-red-800",
    text: "The validity end date of this certificate has passed.",
  },
  Suspended: {
    icon: PauseCircle,
    tone: "border-amber-200 bg-amber-50 text-amber-800",
    text: "This certificate has been temporarily suspended.",
  },
  Revoked: {
    icon: Ban,
    tone: "border-red-200 bg-red-50 text-red-800",
    text: "This certificate has been cancelled or revoked.",
  },
  "Not found": {
    icon: HelpCircle,
    tone: "border-slate-200 bg-white text-slate-800",
    text: "No matching certificate was found. Check the certificate or IMO number and try again.",
  },
  "Unable to verify": {
    icon: AlertTriangle,
    tone: "border-amber-200 bg-amber-50 text-amber-800",
    text: "The check could not be completed. Please contact the issuer to confirm this certificate.",
  },
}

function Details({ title, rows }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="text-base font-semibold text-brand-deep">{title}</h3>
      <dl className="mt-4 space-y-4">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-900">{value || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function ResultBanner({ result, label }) {
  const { icon: Icon, tone, text } = RESULTS[result] || RESULTS["Unable to verify"]
  return (
    <div className={`flex items-start gap-4 rounded-2xl border p-5 sm:p-6 ${tone}`}>
      <Icon className="mt-0.5 h-7 w-7 shrink-0" />
      <div className="min-w-0">
        <p className="break-words text-sm font-medium">{label}</p>
        <h2 className="text-2xl font-bold">{result}</h2>
        <p className="mt-1 text-sm">{text}</p>
      </div>
    </div>
  )
}

function Certificate({ cert }) {
  return (
    <article className="space-y-5 pb-4">
      <ResultBanner result={cert.result} label={`Certificate ${cert.certificateNumber}`} />
      <div className="grid gap-5 md:grid-cols-2">
        <Details
          title="Vessel details"
          rows={[
            ["Ship name", cert.shipName],
            ["IMO number", cert.imoNumber],
            ["Ship owner", cert.shipOwner],
            ["Address", cert.address],
          ]}
        />
        <Details
          title="Insurance details"
          rows={[
            ["Insurance type", cert.insuranceType],
            ["Insurance date", formatDay(cert.insuranceDate)],
            ["Valid from", formatDay(cert.validFrom)],
            ["Valid to", formatDay(cert.validTo)],
            ["Remarks", cert.remarks],
          ]}
        />
      </div>
    </article>
  )
}

export default function VerifyCertificate() {
  const [number, setNumber] = useState("")
  const [loading, setLoading] = useState(false)
  const [outcome, setOutcome] = useState(null)

  const verify = async (event) => {
    event.preventDefault()
    const value = number.trim()
    if (!value || loading) return

    setLoading(true)
    setOutcome(null)
    try {
      const response = await fetch(`${API_URL}/insurance-certificates/verify?number=${encodeURIComponent(value)}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      })
      const body = await response.json()
      if (!Array.isArray(body?.certificates)) throw new Error("Unexpected response")
      setOutcome(body)
    } catch {
      // Server down, timeout or bad response: never guess a result.
      setOutcome({ result: "Unable to verify", searched: value, certificates: [] })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-brand-mist">
      <div className="border-b border-slate-200 bg-white">
        <div className="page-shell pb-10 pt-10">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-navy">
              <ShieldCheck className="h-3.5 w-3.5" />
              Ship insurance
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-brand-deep sm:text-4xl">Verify certificate</h1>
            <p className="mt-2 text-base text-slate-600">
              Enter a certificate number or a ship&apos;s IMO number to check it against our records.
            </p>
          </div>

          <form onSubmit={verify} className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 shadow-sm sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="search"
                  aria-label="Certificate number or IMO number"
                  placeholder="Certificate number or IMO number"
                  maxLength={100}
                  value={number}
                  onChange={(event) => setNumber(event.target.value)}
                  className="h-12 rounded-xl border-slate-200 bg-white pl-10 text-base shadow-none focus-visible:ring-brand-navy/20"
                />
              </div>
              <Button
                type="submit"
                disabled={loading || !number.trim()}
                className="h-12 shrink-0 rounded-xl bg-brand-navy px-6 text-sm font-semibold hover:bg-brand-deep"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? "Checking…" : "Verify Certificate"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="page-shell py-8" aria-live="polite">
        {outcome && (
          <div className="space-y-5">
            {outcome.certificates.length > 1 && (
              <h2 className="text-xl font-semibold text-brand-deep">
                {outcome.certificates.length} certificates found for {outcome.searched}
              </h2>
            )}

            {outcome.certificates.length ? (
              outcome.certificates.map((cert) => <Certificate key={cert.certificateNumber} cert={cert} />)
            ) : (
              <ResultBanner result={outcome.result} label={`Searched for ${outcome.searched}`} />
            )}

            <p className="flex items-start gap-2 text-sm text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              This result is a database record match. It is not independent proof that a certificate is authentic. To
              confirm authenticity, contact the issuing insurer.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
