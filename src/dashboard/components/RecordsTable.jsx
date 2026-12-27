import { Eye, Paperclip, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { fileHref } from "../../utils/fileUrl"
import { DOCUMENT_TYPE_BY_KEY } from "../lib/documentTypes"
import { formatDate, timeAgo } from "../lib/format"
import { ExpiryBadge, Skeleton, TypeChip } from "./ui"

const actionButton =
  "inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"

function RowActions({ row, onView, onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
      <button type="button" className={actionButton} onClick={() => onView(row)} aria-label={`View ${row.title}`} title="View">
        <Eye className="h-4 w-4" />
      </button>
      <button type="button" className={actionButton} onClick={() => onEdit(row)} aria-label={`Edit ${row.title}`} title="Edit">
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={cn(actionButton, "hover:bg-red-50 hover:text-red-600")}
        onClick={() => onDelete(row)}
        aria-label={`Delete ${row.title}`}
        title="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

function FileLink({ row, type }) {
  const href = fileHref(row.fileUrl)
  if (!href) return <span className="text-slate-400">{type.hasFile ? "None" : "—"}</span>
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 hover:underline"
      title={row.fileName || "Open file"}
    >
      <Paperclip className="h-4 w-4" /> Open
    </a>
  )
}

function RecordIcon({ type }) {
  return (
    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset", type.tone)}>
      <type.icon className="h-4 w-4" />
    </span>
  )
}

export default function RecordsTable({ rows, loading, showType, onView, onEdit, onDelete }) {
  const columnCount = showType ? 7 : 6
  const initialLoad = loading && rows.length === 0
  const validRows = rows.filter((row) => DOCUMENT_TYPE_BY_KEY[row.docType])

  return (
    <>
      {/* Phones and small tablets: one card per record */}
      <ul className={cn("divide-y divide-slate-100 md:hidden", loading && !initialLoad && "opacity-60")}>
        {initialLoad
          ? Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="space-y-2 p-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </li>
            ))
          : validRows.map((row) => {
              const type = DOCUMENT_TYPE_BY_KEY[row.docType]
              const secondary = type.secondary(row)
              const details = type.details(row)
              return (
                <li key={`${row.docType}-${row._id}`} className="p-4 active:bg-slate-50" onClick={() => onView(row)}>
                  <div className="flex items-start gap-3">
                    <RecordIcon type={type} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{row.title}</p>
                      {(secondary || details.length > 0) && (
                        <p className="truncate text-xs text-slate-500">{[secondary, ...details].filter(Boolean).join(" · ")}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {showType && <TypeChip type={type} />}
                        <ExpiryBadge value={row.expiresAt} />
                        <span className="text-xs text-slate-500">{formatDate(row.expiresAt)}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-3">
                          <FileLink row={row} type={type} />
                          <span>{timeAgo(row.createdAt)}</span>
                        </span>
                        <RowActions row={row} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
      </ul>

      {/* Tablets and desktops: table. Secondary columns appear as the screen gets wider. */}
      <div className="hidden md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Record</th>
              {showType && <th className="px-4 py-3">Type</th>}
              <th className="hidden px-4 py-3 xl:table-cell">Details</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">File</th>
              <th className="hidden px-4 py-3 lg:table-cell">Added</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className={cn("divide-y divide-slate-100 transition-opacity", loading && !initialLoad && "opacity-60")}>
            {initialLoad
              ? Array.from({ length: 6 }, (_, index) => (
                  <tr key={index}>
                    {Array.from({ length: columnCount }, (_, cell) => (
                      <td key={cell} className="px-4 py-4">
                        <Skeleton className="h-4 w-full max-w-[140px]" />
                      </td>
                    ))}
                  </tr>
                ))
              : validRows.map((row) => {
                  const type = DOCUMENT_TYPE_BY_KEY[row.docType]
                  const secondary = type.secondary(row)
                  const details = type.details(row)

                  return (
                    <tr
                      key={`${row.docType}-${row._id}`}
                      className="cursor-pointer transition-colors hover:bg-slate-50/80"
                      onClick={() => onView(row)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <RecordIcon type={type} />
                          <div className="min-w-0">
                            <p className="max-w-[16rem] truncate font-medium text-slate-900 2xl:max-w-[24rem]">{row.title}</p>
                            {secondary && <p className="max-w-[16rem] truncate text-xs text-slate-500">{secondary}</p>}
                          </div>
                        </div>
                      </td>
                      {showType && (
                        <td className="px-4 py-3">
                          <TypeChip type={type} />
                        </td>
                      )}
                      <td className="hidden px-4 py-3 text-slate-600 xl:table-cell">
                        {details.length ? (
                          <span className="block max-w-[16rem] truncate">{details.join(" · ")}</span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-slate-700">{formatDate(row.expiresAt)}</span>
                          <ExpiryBadge value={row.expiresAt} />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <FileLink row={row} type={type} />
                      </td>
                      <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">
                        <span title={formatDate(row.createdAt)}>{timeAgo(row.createdAt) || "—"}</span>
                      </td>
                      <td className="px-4 py-3">
                        <RowActions row={row} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>
    </>
  )
}
