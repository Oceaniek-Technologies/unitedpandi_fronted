import { AlertCircle, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { expiryInfo } from "../lib/format"

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({ title, description, action, children, className, bodyClassName }) {
  return (
    <section className={cn("rounded-2xl border border-slate-200 bg-white shadow-sm", className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  )
}

export function Skeleton({ className }) {
  return <div className={cn("animate-pulse rounded-md bg-slate-200/70", className)} />
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-100 bg-red-50/60 px-6 py-10 text-center">
      <AlertCircle className="h-8 w-8 text-red-500" />
      <div>
        <p className="text-sm font-semibold text-red-800">Something went wrong</p>
        <p className="mt-1 text-sm text-red-700">{message || "Could not load this section."}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div>
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}

const EXPIRY_STYLES = {
  expired: "bg-red-50 text-red-700 ring-red-200",
  soon: "bg-amber-50 text-amber-800 ring-amber-200",
  valid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  none: "bg-slate-100 text-slate-500 ring-slate-200",
}

function expiryLabel({ state, days }) {
  if (state === "expired") return days === -1 ? "Expired yesterday" : `Expired ${Math.abs(days)}d ago`
  if (state === "soon") return days === 0 ? "Expires today" : `Expires in ${days}d`
  if (state === "valid") return "Valid"
  return "No expiry date"
}

export function ExpiryBadge({ value, className }) {
  const info = expiryInfo(value)
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        EXPIRY_STYLES[info.state],
        className,
      )}
    >
      {expiryLabel(info)}
    </span>
  )
}

export function TypeChip({ type, className }) {
  if (!type) return null
  const Icon = type.icon
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        type.tone,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {type.shortLabel}
    </span>
  )
}

const STATUS_STYLES = {
  Valid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Expired: "bg-red-50 text-red-700 ring-red-200",
  Suspended: "bg-amber-50 text-amber-800 ring-amber-200",
  Revoked: "bg-slate-200 text-slate-700 ring-slate-300",
}

export function StatusPill({ value }) {
  if (!value) return <span className="text-slate-400">—</span>
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        STATUS_STYLES[value] || "bg-slate-100 text-slate-600 ring-slate-200",
      )}
    >
      {value}
    </span>
  )
}

export const buttonPrimary =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"

export const buttonSecondary =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"

export const buttonDanger =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-red-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
