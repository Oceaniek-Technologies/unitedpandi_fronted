import { useEffect, useState } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { useSelector } from "react-redux"
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, FileStack, Plus, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { ActivityChart, BarList } from "../components/charts"
import { buttonPrimary, EmptyState, ErrorState, ExpiryBadge, PageHeader, Panel, Skeleton, TypeChip } from "../components/ui"
import { listRecords } from "../lib/api"
import { DOCUMENT_TYPE_BY_KEY, DOCUMENT_TYPES } from "../lib/documentTypes"
import { formatDate, timeAgo } from "../lib/format"

function greetingForHour(hour) {
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function Kpi({ label, value, hint, icon, tone, accent, to }) {
  const Icon = icon
  const body = (
    <div className="relative overflow-hidden p-5">
      <span className={cn("absolute inset-y-0 left-0 w-1", accent)} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">
            {value === undefined ? <Skeleton className="h-8 w-16" /> : value.toLocaleString()}
          </p>
          {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
        </div>
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", tone)}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  )
  const base = "rounded-2xl border border-slate-200 bg-white shadow-sm"
  return to ? (
    <Link to={to} className={cn(base, "block transition hover:border-slate-300 hover:shadow-md")}>
      {body}
    </Link>
  ) : (
    <div className={base}>{body}</div>
  )
}

const ATTENTION_TABS = [
  { key: "expired", label: "Expired", icon: AlertTriangle },
  { key: "soon", label: "Expiring soon", icon: Clock },
]

function NeedsAttention({ counts }) {
  const [tab, setTab] = useState(counts.expired > 0 || counts.soon === 0 ? "expired" : "soon")
  const [state, setState] = useState({ rows: [], loading: true, error: "" })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    listRecords({ type: "all", expiry: tab, sort: "expiry", limit: 6 }, controller.signal)
      .then((result) => setState({ rows: result.data, loading: false, error: "" }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ rows: [], loading: false, error: error.message })
      })
    return () => controller.abort()
  }, [tab, attempt])

  const selectTab = (key) => {
    if (key === tab) return
    setState({ rows: [], loading: true, error: "" })
    setTab(key)
  }

  return (
    <Panel
      title="Needs attention"
      description="Expired or due within 30 days"
      action={
        <Link to={`/dashboard/expiring?tab=${tab}`} className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800">
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
      bodyClassName="p-0"
    >
      <div className="flex gap-1 border-b border-slate-100 px-3 pt-2">
        {ATTENTION_TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => selectTab(item.key)}
            className={cn(
              "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
              tab === item.key ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-800",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
            <span className="rounded-full bg-slate-100 px-1.5 text-xs font-semibold tabular-nums text-slate-600">{counts[item.key]}</span>
          </button>
        ))}
      </div>

      {state.loading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : state.error ? (
        <div className="p-5">
          <ErrorState message={state.error} onRetry={() => { setState({ rows: [], loading: true, error: "" }); setAttempt((n) => n + 1) }} />
        </div>
      ) : state.rows.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={tab === "expired" ? "Nothing has expired" : "Nothing is expiring soon"}
          description="Every record with an expiry date is in good standing."
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {state.rows.map((row) => {
            const type = DOCUMENT_TYPE_BY_KEY[row.docType]
            return (
              <li key={`${row.docType}-${row._id}`}>
                <Link
                  to={`/dashboard/documents/${row.docType}?q=${encodeURIComponent(row.title)}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{row.title}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <TypeChip type={type} />
                      <span>{formatDate(row.expiresAt)}</span>
                    </div>
                  </div>
                  <ExpiryBadge value={row.expiresAt} />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}

export default function OverviewPage() {
  const { data, loading, error, reload } = useOutletContext()
  const user = useSelector((state) => state.auth.user)
  const summary = data?.summary
  const today = new Date()
  const greeting = greetingForHour(today.getHours())
  const firstName = (user?.name || "Admin").split(" ")[0]
  const todayLabel = today.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <>
      <PageHeader
        title={`${greeting}, ${firstName}`}
        description={`${todayLabel} · Live summary of every certificate and record.`}
        actions={
          <Link to="/dashboard/documents?new=1" className={buttonPrimary}>
            <Plus className="h-4 w-4" /> Add record
          </Link>
        }
      />

      {error && !data ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi
              label="Total records"
              value={summary?.totalDocuments}
              hint="Across all certificate types"
              icon={FileStack}
              tone="bg-blue-50 text-blue-600"
              accent="bg-blue-500"
              to="/dashboard/documents"
            />
            <Kpi
              label="Expiring soon"
              value={summary?.expiringSoon}
              hint="Within the next 30 days"
              icon={Clock}
              tone="bg-amber-50 text-amber-600"
              accent="bg-amber-500"
              to="/dashboard/expiring?tab=soon"
            />
            <Kpi
              label="Expired"
              value={summary?.expired}
              hint="Past their expiry date"
              icon={AlertTriangle}
              tone="bg-red-50 text-red-600"
              accent="bg-red-500"
              to="/dashboard/expiring?tab=expired"
            />
            <Kpi
              label="Administrators"
              value={summary?.admins}
              hint="Accounts with admin access"
              icon={ShieldCheck}
              tone="bg-emerald-50 text-emerald-600"
              accent="bg-emerald-500"
            />
          </div>

          <Panel title="Quick actions" description="Start a new record by type">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {DOCUMENT_TYPES.map((type) => (
                <Link
                  key={type.key}
                  to={`/dashboard/documents/${type.key}?new=1`}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 transition hover:border-blue-300 hover:bg-blue-50/50"
                >
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset", type.tone)}>
                    <type.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 text-sm font-semibold text-slate-700 group-hover:text-slate-900">
                    <span className="block truncate">Add {type.shortLabel}</span>
                  </span>
                  <Plus className="ml-auto h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-600" />
                </Link>
              ))}
            </div>
          </Panel>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <Panel title="Records by type" description="Totals and expiry status" className="lg:col-span-3">
              {loading || !data?.byType ? (
                <div className="space-y-5">
                  {DOCUMENT_TYPES.map((type) => (
                    <Skeleton key={type.key} className="h-9 w-full" />
                  ))}
                </div>
              ) : (
                <BarList
                  items={(data.byType || []).map((entry) => {
                    const type = DOCUMENT_TYPE_BY_KEY[entry.key]
                    return {
                      key: entry.key,
                      label: type?.pluralLabel || entry.label,
                      value: entry.total || 0,
                      icon: type?.icon,
                      bar: type?.bar,
                      to: `/dashboard/documents/${entry.key}`,
                      meta: (
                        <>
                          <span className={entry.expired ? "font-medium text-red-600" : "text-slate-400"}>{entry.expired || 0} expired</span>
                          <span className={entry.expiringSoon ? "font-medium text-amber-600" : "text-slate-400"}>{entry.expiringSoon || 0} expiring soon</span>
                        </>
                      ),
                    }
                  })}
                />
              )}
            </Panel>

            <Panel title="Added in the last 6 months" description="New records, all types" className="lg:col-span-2">
              {loading || !data?.activity ? (
                <Skeleton className="h-52 w-full" />
              ) : (
                <ActivityChart data={data.activity || []} />
              )}
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {summary ? (
              <NeedsAttention counts={{ expired: summary.expired, soon: summary.expiringSoon }} />
            ) : (
              <Panel title="Needs attention">
                <Skeleton className="h-48 w-full" />
              </Panel>
            )}

            <Panel
              title="Recently added"
              description="Latest records across all types"
              action={
                <Link to="/dashboard/documents" className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
              bodyClassName="p-0"
            >
              {loading || !data ? (
                <div className="space-y-3 p-5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : !(data.recentDocuments || []).length ? (
                <EmptyState
                  icon={FileStack}
                  title="No records yet"
                  description="Add your first certificate to see it here."
                  action={
                    <Link to="/dashboard/documents?new=1" className={buttonPrimary}>
                      <Plus className="h-4 w-4" /> Add record
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {(data.recentDocuments || []).slice(0, 6).map((item) => {
                    const type = DOCUMENT_TYPE_BY_KEY[item.type]
                    return (
                      <li key={`${item.type}-${item.id}`}>
                        <Link
                          to={`/dashboard/documents/${item.type}?q=${encodeURIComponent(item.title)}`}
                          className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                              <TypeChip type={type} />
                              <span>{timeAgo(item.createdAt)}</span>
                            </div>
                          </div>
                          <ExpiryBadge value={item.expiresAt} />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      )}
    </>
  )
}
