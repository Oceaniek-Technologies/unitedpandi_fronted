import { useCallback, useEffect, useState } from "react"
import { Navigate, useOutletContext, useParams, useSearchParams } from "react-router-dom"
import { AlertTriangle, Clock, FileSearch, FolderOpen, Plus, RefreshCw, Search, X } from "lucide-react"
import toast from "react-hot-toast"
import { cn } from "@/lib/utils"
import ConfirmDialog from "../components/ConfirmDialog"
import Pagination from "../components/Pagination"
import RecordFormDialog from "../components/RecordFormDialog"
import RecordsTable from "../components/RecordsTable"
import RecordViewDialog from "../components/RecordViewDialog"
import { buttonPrimary, buttonSecondary, EmptyState, ErrorState, PageHeader } from "../components/ui"
import { deleteRecord, listRecords } from "../lib/api"
import { DOCUMENT_TYPE_BY_KEY } from "../lib/documentTypes"

const DEFAULT_LIMIT = 10
const LIMITS = [10, 25, 50]

const EXPIRY_OPTIONS = [
  { value: "", label: "Any expiry" },
  { value: "valid", label: "Valid" },
  { value: "soon", label: "Expiring soon (30 days)" },
  { value: "expired", label: "Expired" },
  { value: "none", label: "No expiry date" },
]

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A–Z" },
  { value: "expiry", label: "Expiry date" },
]

const ALERT_TABS = [
  { value: "soon", label: "Expiring soon", icon: Clock, key: "expiringSoon" },
  { value: "expired", label: "Expired", icon: AlertTriangle, key: "expired" },
]

const selectClass =
  "h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm sm:w-auto focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"

/**
 * One page for every record list:
 *  - /dashboard/documents          all types
 *  - /dashboard/documents/:type    one type
 *  - /dashboard/expiring           expiry alerts (mode="expiring")
 * Filters live in the URL, so a page can be refreshed, shared and navigated with the back button.
 */
export default function RecordsPage({ mode = "browse" }) {
  const { type: typeParam } = useParams()
  const { data: dashboard, reload } = useOutletContext()
  const [searchParams, setSearchParams] = useSearchParams()

  const isExpiring = mode === "expiring"
  const typeKey = isExpiring ? "all" : typeParam || "all"
  const type = DOCUMENT_TYPE_BY_KEY[typeKey]

  const qParam = searchParams.get("q") || ""
  const expiryParam = searchParams.get("expiry") || ""
  const sortParam = searchParams.get("sort") || "newest"
  const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1)
  const limitParam = parseInt(searchParams.get("limit"), 10)
  const limit = LIMITS.includes(limitParam) ? limitParam : DEFAULT_LIMIT
  const tab = searchParams.get("tab") === "expired" ? "expired" : "soon"

  // The expiry-alerts page is always filtered; the sort is by soonest expiry.
  const expiry = isExpiring ? tab : expiryParam
  const canSortByExpiry = ["valid", "soon", "expired"].includes(expiry)
  const sort = isExpiring ? "expiry" : sortParam === "expiry" && !canSortByExpiry ? "newest" : sortParam

  const [searchInput, setSearchInput] = useState(qParam)
  const [state, setState] = useState({ rows: [], total: 0, totalPages: 1, loading: true, error: "" })
  const [reloadKey, setReloadKey] = useState(0)

  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const updateParams = useCallback(
    (patch, { replace = true } = {}) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          Object.entries(patch).forEach(([key, value]) => {
            if (value === "" || value === null || value === undefined) next.delete(key)
            else next.set(key, String(value))
          })
          if (!("page" in patch)) next.delete("page")
          if (next.get("page") === "1") next.delete("page")
          if (next.get("sort") === "newest") next.delete("sort")
          if (next.get("limit") === String(DEFAULT_LIMIT)) next.delete("limit")
          return next
        },
        { replace },
      )
    },
    [setSearchParams],
  )

  // Keep the search box in step with the URL (e.g. when the top bar search is used).
  useEffect(() => {
    setSearchInput(qParam)
  }, [qParam])

  // Debounce typing into the URL.
  useEffect(() => {
    if (searchInput.trim() === qParam) return undefined
    const timer = setTimeout(() => updateParams({ q: searchInput.trim() }), 350)
    return () => clearTimeout(timer)
  }, [searchInput, qParam, updateParams])

  // "?new=1" (from the overview) opens the create dialog, then clears itself.
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setCreating(true)
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          next.delete("new")
          return next
        },
        { replace: true },
      )
    }
  }, [searchParams, setSearchParams])

  // Load the list whenever a filter, the page or the reload counter changes.
  useEffect(() => {
    if (!type && typeKey !== "all") return undefined
    const controller = new AbortController()
    setState((prev) => ({ ...prev, loading: true, error: "" }))

    listRecords({ type: typeKey, q: qParam, expiry, sort, page, limit }, controller.signal)
      .then((result) => {
        const totalPages = result.pagination.totalPages
        if (page > totalPages) {
          updateParams({ page: totalPages })
          return
        }
        setState({ rows: result.data, total: result.pagination.total, totalPages, loading: false, error: "" })
      })
      .catch((error) => {
        if (error.name === "AbortError") return
        setState((prev) => ({ ...prev, loading: false, error: error.message || "Could not load records." }))
      })

    return () => controller.abort()
  }, [type, typeKey, qParam, expiry, sort, page, limit, reloadKey, updateParams])

  if (typeKey !== "all" && !type) return <Navigate to="/dashboard/documents" replace />

  const refreshAll = () => {
    setReloadKey((n) => n + 1)
    reload()
  }

  const filtersActive = Boolean(qParam || (!isExpiring && expiryParam) || (!isExpiring && sortParam !== "newest"))
  const clearFilters = () => {
    setSearchInput("")
    setSearchParams(isExpiring ? { tab } : {}, { replace: true })
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await deleteRecord(deleting.docType, deleting._id)
      toast.success("Record deleted")
      const wasLastOnPage = state.rows.length === 1 && page > 1
      setDeleting(null)
      setViewing(null)
      if (wasLastOnPage) updateParams({ page: page - 1 })
      else setReloadKey((n) => n + 1)
      reload()
    } catch (error) {
      toast.error(error.message || "Could not delete this record.")
    } finally {
      setDeleteBusy(false)
    }
  }

  const handleSaved = () => {
    setEditing(null)
    setCreating(false)
    setViewing(null)
    refreshAll()
  }

  const title = isExpiring ? "Expiry alerts" : type ? type.pluralLabel : "All records"
  const description = isExpiring
    ? "Certificates that have expired or will expire within the next 30 days."
    : type
      ? type.description
      : "Every certificate and record, across all types."

  const hasRows = state.rows.length > 0

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <button type="button" className={buttonSecondary} onClick={refreshAll} disabled={state.loading} title="Refresh">
              <RefreshCw className={cn("h-4 w-4", state.loading && "animate-spin")} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button type="button" className={buttonPrimary} onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4" /> {type ? `Add ${type.shortLabel}` : "Add record"}
            </button>
          </>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {isExpiring && (
          <div className="flex gap-1 border-b border-slate-100 px-3 pt-2">
            {ALERT_TABS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => updateParams({ tab: item.value })}
                className={cn(
                  "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                  tab === item.value ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-800",
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                {dashboard && (
                  <span className="rounded-full bg-slate-100 px-1.5 text-xs font-semibold tabular-nums text-slate-600">
                    {dashboard.summary[item.key]}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, certificate number, seaman book, IMO..."
              aria-label="Search records"
              className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
            {!isExpiring && (
              <>
                <select value={expiryParam} onChange={(e) => {
                    const next = e.target.value
                    const dateFilter = ["valid", "soon", "expired"].includes(next)
                    updateParams(sortParam === "expiry" && !dateFilter ? { expiry: next, sort: "" } : { expiry: next })
                  }} className={selectClass} aria-label="Filter by expiry">
                  {EXPIRY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <select value={sort} onChange={(e) => updateParams({ sort: e.target.value })} className={selectClass} aria-label="Sort records">
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} disabled={option.value === "expiry" && !canSortByExpiry}>
                      {option.label}
                      {option.value === "expiry" && !canSortByExpiry ? " (pick an expiry filter)" : ""}
                    </option>
                  ))}
                </select>
              </>
            )}
            {filtersActive && (
              <button type="button" onClick={clearFilters} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
                <X className="h-4 w-4" /> Clear
              </button>
            )}
          </div>
        </div>

        {state.error && !hasRows ? (
          <div className="p-5">
            <ErrorState message={state.error} onRetry={() => setReloadKey((n) => n + 1)} />
          </div>
        ) : !state.loading && !hasRows ? (
          filtersActive || isExpiring ? (
            <EmptyState
              icon={FileSearch}
              title={isExpiring && !filtersActive ? (tab === "expired" ? "Nothing has expired" : "Nothing is expiring soon") : "No records match your search"}
              description={isExpiring && !filtersActive ? "Every record with an expiry date is in good standing." : "Try a different search term or clear the filters."}
              action={
                filtersActive && (
                  <button type="button" className={buttonSecondary} onClick={clearFilters}>
                    Clear filters
                  </button>
                )
              }
            />
          ) : (
            <EmptyState
              icon={FolderOpen}
              title={type ? `No ${type.pluralLabel.toLowerCase()} yet` : "No records yet"}
              description="Add your first record to start managing certificates here."
              action={
                <button type="button" className={buttonPrimary} onClick={() => setCreating(true)}>
                  <Plus className="h-4 w-4" /> {type ? `Add ${type.shortLabel}` : "Add record"}
                </button>
              }
            />
          )
        ) : (
          <>
            <RecordsTable
              rows={state.rows}
              loading={state.loading}
              showType={!type}
              onView={setViewing}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
            <Pagination
              page={page}
              totalPages={state.totalPages}
              total={state.total}
              limit={limit}
              disabled={state.loading}
              onPage={(next) => updateParams({ page: next }, { replace: false })}
              onLimit={(next) => updateParams({ limit: next })}
            />
          </>
        )}
      </div>

      <RecordViewDialog
        record={viewing}
        onClose={() => setViewing(null)}
        onEdit={(record) => {
          setViewing(null)
          setEditing(record)
        }}
        onDelete={(record) => {
          setViewing(null)
          setDeleting(record)
        }}
      />

      {editing && (
        <RecordFormDialog key={`${editing.docType}-${editing._id}`} mode="edit" record={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}

      {creating && (
        <RecordFormDialog mode="create" typeKey={type?.key} allowTypeChoice={!type} onClose={() => setCreating(false)} onSaved={handleSaved} />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this record?"
        description={deleting ? `"${deleting.title}" will be permanently removed. This cannot be undone.` : ""}
        loading={deleteBusy}
        onConfirm={confirmDelete}
      />
    </>
  )
}
