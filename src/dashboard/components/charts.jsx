import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"

/** Horizontal bars, one row per item. */
export function BarList({ items = [] }) {
  const max = Math.max(1, ...items.map((item) => item.value || 0))
  return (
    <ul className="space-y-4">
      {items.map((item) => {
        const Row = item.to ? Link : "div"
        return (
          <li key={item.key}>
            <Row
              {...(item.to ? { to: item.to } : {})}
              className={cn("group block rounded-lg", item.to && "-mx-2 px-2 py-1 transition hover:bg-slate-50")}
            >
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2 font-medium text-slate-700">
                  {item.icon && <item.icon className="h-4 w-4 shrink-0 text-slate-400" />}
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-slate-900">{(item.value || 0).toLocaleString()}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={cn("h-full rounded-full transition-all duration-500", item.bar || "bg-blue-500")}
                  style={{ width: `${Math.max(item.value > 0 ? 3 : 0, ((item.value || 0) / max) * 100)}%` }}
                />
              </div>
              {item.meta && <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">{item.meta}</div>}
            </Row>
          </li>
        )
      })}
    </ul>
  )
}

/** Vertical bars, one per month. */
export function ActivityChart({ data = [] }) {
  const rows = Array.isArray(data) ? data : []
  const max = Math.max(1, ...rows.map((d) => d.total || 0))
  const hasData = rows.some((d) => d.total > 0)

  return (
    <div>
      <div className="flex h-44 items-end gap-3 sm:gap-4" role="img" aria-label="Records added per month">
        {rows.map((month) => (
          <div key={month.key} className="flex h-full flex-1 flex-col justify-end" title={`${month.label}: ${month.total || 0} added`}>
            <span className="mb-1 text-center text-xs font-medium tabular-nums text-slate-600">{month.total || 0}</span>
            <div
              className={cn(
                "w-full rounded-t-md transition-all duration-500",
                month.total > 0 ? "bg-blue-500" : "bg-slate-200",
              )}
              style={{ height: `${month.total > 0 ? Math.max(6, ((month.total || 0) / max) * 100) : 4}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 border-t border-slate-100 pt-2 sm:gap-4">
        {rows.map((month) => (
          <span key={month.key} className="flex-1 text-center text-xs text-slate-500">
            {month.label}
          </span>
        ))}
      </div>
      {!hasData && <p className="mt-3 text-center text-xs text-slate-400">No records were added in the last 6 months.</p>}
    </div>
  )
}
