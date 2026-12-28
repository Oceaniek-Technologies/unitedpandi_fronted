import { useCallback, useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ScrollText, Search } from "lucide-react"
import { inputClass } from "@/components/forms/formStyles"
import Pagination from "./Pagination"
import { EmptyState, ErrorState, Panel, Skeleton } from "./ui"

/**
 * Search box + table + pages, shared by the three certificate screens.
 * Search, status and page live in the URL. Change `refreshKey` to load again.
 */
export default function CertificateList({ load, columns, renderRow, placeholder, statuses, refreshKey, emptyText }) {
  const [params, setParams] = useSearchParams()
  const q = params.get("q") || ""
  const status = params.get("status") || ""
  const page = Number(params.get("page")) || 1
  const limit = Number(params.get("limit")) || 10

  const [text, setText] = useState(q)
  const [body, setBody] = useState(null)
  const [error, setError] = useState("")
  const requestId = useRef(0)

  useEffect(() => setText(q), [q])

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries({ page: "", ...changes }).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    setParams(next)
  }

  const fetchRows = useCallback(async () => {
    const id = ++requestId.current
    setError("")
    try {
      const result = await load({ q, status, page, limit })
      if (id === requestId.current) setBody(result)
    } catch (err) {
      if (id === requestId.current) setError(err.message)
    }
  }, [load, q, status, page, limit])

  useEffect(() => {
    fetchRows()
  }, [fetchRows, refreshKey])

  return (
    <Panel bodyClassName="p-0">
      <form
        className="flex flex-col gap-2 border-b border-slate-100 p-4 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault()
          update({ q: text.trim() })
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              if (!event.target.value && q) update({ q: "" })
            }}
            placeholder={`${placeholder} (press Enter)`}
            aria-label={placeholder}
            className={`${inputClass()} pl-9`}
          />
        </div>
        {statuses && (
          <select
            value={status}
            onChange={(event) => update({ status: event.target.value })}
            aria-label="Status"
            className={`${inputClass()} sm:w-48`}
          >
            <option value="">Any status</option>
            {statuses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        )}
      </form>

      {error ? (
        <div className="p-4">
          <ErrorState message={error} onRetry={fetchRows} />
        </div>
      ) : !body ? (
        <div className="space-y-3 p-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : body.data.length === 0 ? (
        <EmptyState icon={ScrollText} title={q || status ? "No matches" : "Nothing here yet"} description={q || status ? "Try a different search or status." : emptyText} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="whitespace-nowrap px-4 py-3 font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">{body.data.map(renderRow)}</tbody>
          </table>
        </div>
      )}

      {!error && body && (
        <Pagination
          {...body.pagination}
          onPage={(value) => update({ page: String(value) })}
          onLimit={(value) => update({ limit: String(value) })}
        />
      )}
    </Panel>
  )
}

export function ResultBadge({ value }) {
  const tone =
    {
      Active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      Expired: "bg-red-50 text-red-700 ring-red-200",
      Revoked: "bg-red-50 text-red-700 ring-red-200",
      Suspended: "bg-amber-50 text-amber-800 ring-amber-200",
      "Not yet valid": "bg-amber-50 text-amber-800 ring-amber-200",
    }[value] || "bg-slate-100 text-slate-600 ring-slate-200"
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tone}`}>{value}</span>
  )
}
