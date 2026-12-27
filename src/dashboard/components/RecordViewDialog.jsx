import { CalendarClock, Download, ExternalLink, FileText, GraduationCap, Paperclip, Pencil, Ship, Trash2, User } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { fileHref } from "../../utils/fileUrl"
import { DOCUMENT_TYPE_BY_KEY } from "../lib/documentTypes"
import { formatDate } from "../lib/format"
import { buttonDanger, buttonSecondary, ExpiryBadge, StatusPill, TypeChip } from "./ui"

const SECTION_ICONS = {
  Certificate: FileText,
  Holder: User,
  Qualification: GraduationCap,
  Validity: CalendarClock,
  Vessel: Ship,
}

function Field({ label, children, full }) {
  return (
    <div className={cn("min-w-0", full && "sm:col-span-2 lg:col-span-3")}>
      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm text-slate-900">{children}</dd>
    </div>
  )
}

function Section({ title, icon, children }) {
  const Icon = icon
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-blue-600">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </header>
      {children}
    </section>
  )
}

export default function RecordViewDialog({ record, onClose, onEdit, onDelete }) {
  const type = record ? DOCUMENT_TYPE_BY_KEY[record.docType] : null
  const href = record ? fileHref(record.fileUrl) : ""

  return (
    <Dialog open={Boolean(record && type)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[94vh] w-[calc(100vw-1rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-2xl border-slate-200 p-0 sm:w-[calc(100vw-3rem)]">
        {record && type && (
          <>
            <div className="flex items-center gap-4 border-b border-slate-200 bg-white px-5 py-4 pr-14 sm:px-7 sm:py-5">
              <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset", type.tone)}>
                <type.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="break-words text-lg leading-tight sm:text-xl">{record.title}</DialogTitle>
                <DialogDescription asChild>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                    <TypeChip type={type} />
                    <ExpiryBadge value={record.expiresAt} />
                    <span>
                      Added {formatDate(record.createdAt)}
                      {record.updatedAt && formatDate(record.updatedAt) !== formatDate(record.createdAt)
                        ? ` · Updated ${formatDate(record.updatedAt)}`
                        : ""}
                    </span>
                  </div>
                </DialogDescription>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50 px-5 py-5 sm:px-7 sm:py-6">
              {type.sections.map((section) => (
                <Section key={section.title} title={section.title} icon={SECTION_ICONS[section.title] || FileText}>
                  <dl className="grid grid-cols-1 gap-x-5 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                    {section.fields.map((field) => {
                      const raw = record[field.name]
                      let content = raw
                      if (field.type === "date") content = formatDate(raw)
                      else if (field.name === "status") content = <StatusPill value={raw} />
                      const isEmpty = raw === undefined || raw === null || raw === ""
                      return (
                        <Field key={field.name} label={field.label} full={field.full}>
                          {isEmpty ? <span className="text-slate-400">—</span> : content}
                        </Field>
                      )
                    })}
                  </dl>
                </Section>
              ))}

              {type.hasFile && (
                <Section title="Document file" icon={Paperclip}>
                  <div className="p-5">
                    {href ? (
                      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <FileText className="h-5 w-5" />
                          </span>
                          <p className="truncate text-sm font-medium text-slate-900">{record.fileName || "Document"}</p>
                        </div>
                        <div className="flex gap-2">
                          <a href={href} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
                            <ExternalLink className="h-4 w-4" /> Open
                          </a>
                          <a href={href} download={record.fileName || true} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
                            <Download className="h-4 w-4" /> Download
                          </a>
                        </div>
                      </div>
                    ) : (
                      <p className="rounded-lg border border-dashed border-slate-200 px-3.5 py-4 text-sm text-slate-500">
                        No file is attached to this record.
                      </p>
                    )}
                  </div>
                </Section>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-between sm:px-7">
              <button type="button" className={cn(buttonDanger, "sm:w-auto")} onClick={() => onDelete(record)}>
                <Trash2 className="h-4 w-4" /> Delete
              </button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button type="button" className={buttonSecondary} onClick={onClose}>
                  Close
                </button>
                <button
                  type="button"
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
                  onClick={() => onEdit(record)}
                >
                  <Pencil className="h-4 w-4" /> Edit record
                </button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
