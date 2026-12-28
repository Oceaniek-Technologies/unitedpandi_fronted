import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import { AlertTriangle, CheckCircle2, Clock, FileStack } from "lucide-react"
import { ResultBadge } from "../components/CertificateList"
import { buttonPrimary, EmptyState, ErrorState, PageHeader, Panel, Skeleton } from "../components/ui"
import { listCertificates } from "../lib/certificates"
import { formatDay } from "../lib/format"

const CARDS = [
  { label: "Total certificates", status: "", icon: FileStack, tone: "bg-blue-50 text-blue-600" },
  { label: "Active", status: "Active", icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600" },
  { label: "Expiring in 30 days", status: "Expiring soon", icon: Clock, tone: "bg-amber-50 text-amber-600" },
  { label: "Expired", status: "Expired", icon: AlertTriangle, tone: "bg-red-50 text-red-600" },
]

export default function OverviewPage() {
  const user = useSelector((state) => state.auth.user)
  const [data, setData] = useState(null)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setError("")
    try {
      // The first card has no filter, so its rows are also the latest certificates.
      const lists = await Promise.all(CARDS.map((card) => listCertificates({ status: card.status, limit: card.status ? 1 : 6 })))
      setData({ totals: lists.map((list) => list.pagination.total), latest: lists[0].data })
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.name || "Admin"}`}
        description="Summary of ship insurance certificates."
        actions={
          <Link to="/dashboard/certificates" className={buttonPrimary}>
            Manage certificates
          </Link>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CARDS.map(({ label, status, icon: Icon, tone }, index) => (
              <Link
                key={label}
                to={`/dashboard/certificates${status ? `?status=${encodeURIComponent(status)}` : ""}`}
                className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  {data ? (
                    <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">{data.totals[index].toLocaleString()}</p>
                  ) : (
                    <Skeleton className="mt-2 h-9 w-16" />
                  )}
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </Link>
            ))}
          </div>

          <Panel title="Recently added" bodyClassName="p-0">
            {!data ? (
              <div className="p-5">
                <Skeleton className="h-24 w-full" />
              </div>
            ) : data.latest.length === 0 ? (
              <EmptyState icon={FileStack} title="No certificates yet" description="Certificates you add will appear here." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.latest.map((cert) => (
                  <li key={cert._id}>
                    <Link
                      to={`/dashboard/certificates?q=${encodeURIComponent(cert.certificateNumber)}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{cert.certificateNumber}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {cert.shipName} · valid to {formatDay(cert.validTo)}
                        </p>
                      </div>
                      <ResultBadge value={cert.currentStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </>
  )
}
