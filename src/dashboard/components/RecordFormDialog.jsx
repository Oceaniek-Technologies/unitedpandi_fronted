import { useMemo, useRef, useState } from "react"
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  FileText,
  GraduationCap,
  Loader2,
  Paperclip,
  Ship,
  Upload,
  User,
  X,
} from "lucide-react"
import toast from "react-hot-toast"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { FormField } from "../../components/forms/FormUI"
import { inputClass, selectClass, textareaClass } from "../../components/forms/formStyles"
import { fileHref } from "../../utils/fileUrl"
import { saveRecord } from "../lib/api"
import { DATE_ORDER_RULES, DOCUMENT_TYPES, DOCUMENT_TYPE_BY_KEY, FILE_RULES } from "../lib/documentTypes"
import { toInputDate } from "../lib/format"
import { buttonPrimary, buttonSecondary } from "./ui"

const SECTION_ICONS = {
  Certificate: FileText,
  Holder: User,
  Qualification: GraduationCap,
  Validity: CalendarClock,
  Vessel: Ship,
}

function initialValues(type, record) {
  const values = {}
  type.fields.forEach((field) => {
    const raw = record?.[field.name]
    values[field.name] = field.type === "date" ? toInputDate(raw) : (raw ?? "")
  })
  return values
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function SectionCard({ title, children }) {
  const Icon = SECTION_ICONS[title] || FileText
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-blue-600">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </header>
      <div className="grid grid-cols-1 gap-x-5 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  )
}

/**
 * Create or edit one record. Mount it only while it is open.
 *  - mode "create": pass `typeKey` (and `allowTypeChoice` to let the admin pick the type)
 *  - mode "edit":   pass `record` (it must contain `docType` and `_id`)
 */
export default function RecordFormDialog({ mode, typeKey: initialTypeKey, record, allowTypeChoice, onClose, onSaved }) {
  const isEdit = mode === "edit"
  const [typeKey, setTypeKey] = useState(isEdit ? record.docType : initialTypeKey || DOCUMENT_TYPES[0].key)
  const type = DOCUMENT_TYPE_BY_KEY[typeKey]
  const TypeIcon = type.icon

  const [values, setValues] = useState(() => initialValues(type, isEdit ? record : null))
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState("")
  const [saving, setSaving] = useState(false)
  const fileInput = useRef(null)

  const existingFileHref = useMemo(() => (isEdit ? fileHref(record.fileUrl) : ""), [isEdit, record])

  const changeType = (nextKey) => {
    if (nextKey === typeKey) return
    const nextType = DOCUMENT_TYPE_BY_KEY[nextKey]
    setTypeKey(nextKey)
    setValues(initialValues(nextType, null))
    setErrors({})
    setApiError("")
    setFile(null)
    if (fileInput.current) fileInput.current.value = ""
  }

  const setValue = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const pickFile = (event) => {
    const picked = event.target.files?.[0]
    if (!picked) return
    const extension = `.${picked.name.split(".").pop().toLowerCase()}`
    let message = ""
    if (!FILE_RULES.extensions.includes(extension)) message = "Only PDF, JPG and PNG files are allowed."
    else if (picked.size > FILE_RULES.maxBytes) message = `File is too large (${formatBytes(picked.size)}). Maximum is 5 MB.`

    if (message) {
      setErrors((prev) => ({ ...prev, file: message }))
      setFile(null)
      event.target.value = ""
      return
    }
    setErrors((prev) => ({ ...prev, file: "" }))
    setFile(picked)
  }

  const clearFile = () => {
    setFile(null)
    if (fileInput.current) fileInput.current.value = ""
  }

  const validate = () => {
    const next = {}
    type.fields.forEach((field) => {
      const value = String(values[field.name] ?? "").trim()
      if (field.required && !value) next[field.name] = `${field.label} is required`
      else if (value && field.pattern && !field.pattern.test(value)) next[field.name] = field.patternMessage || "Invalid value"
    })
    const order = DATE_ORDER_RULES[typeKey]
    if (order && values[order.start] && values[order.end] && values[order.end] < values[order.start]) {
      next[order.end] = order.message
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async (event) => {
    event.preventDefault()
    setApiError("")
    if (!validate()) {
      setTimeout(() => document.querySelector("[data-form-dialog] .error-message")?.scrollIntoView({ block: "center", behavior: "smooth" }), 0)
      return
    }

    setSaving(true)
    try {
      const saved = await saveRecord(typeKey, { id: isEdit ? record._id : undefined, values, file })
      toast.success(isEdit ? `${type.label} updated` : `${type.label} added`)
      onSaved(saved, typeKey, mode)
    } catch (error) {
      setApiError(error.message || "Could not save this record. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const renderField = (field) => {
    const id = `field-${field.name}`
    const error = errors[field.name]
    const common = { id, name: field.name, value: values[field.name] ?? "", placeholder: field.placeholder }

    let control
    if (field.type === "select") {
      control = (
        <select {...common} onChange={(e) => setValue(field.name, e.target.value)} className={selectClass(!!error)}>
          <option value="">{field.placeholder || "Select"}</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )
    } else if (field.type === "textarea") {
      control = <textarea {...common} rows={3} onChange={(e) => setValue(field.name, e.target.value)} className={textareaClass(!!error)} />
    } else if (field.type === "date") {
      control = (
        <input
          {...common}
          type="date"
          min="1900-01-01"
          max="2100-12-31"
          onChange={(e) => setValue(field.name, e.target.value)}
          className={inputClass(!!error)}
        />
      )
    } else {
      control = <input {...common} type="text" autoComplete="off" onChange={(e) => setValue(field.name, e.target.value)} className={inputClass(!!error)} />
    }

    return (
      <FormField
        key={field.name}
        label={field.label}
        htmlFor={id}
        required={field.required}
        error={error}
        className={field.full ? "sm:col-span-2 lg:col-span-3" : undefined}
      >
        {control}
      </FormField>
    )
  }

  const hasExistingFile = isEdit && existingFileHref

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent
        data-form-dialog
        className="flex max-h-[94vh] w-[calc(100vw-1rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-2xl border-slate-200 p-0 sm:w-[calc(100vw-3rem)]"
        onInteractOutside={(e) => saving && e.preventDefault()}
      >
        {/* Header */}
        <div className="flex items-center gap-4 border-b border-slate-200 bg-white px-5 py-4 pr-14 sm:px-7 sm:py-5">
          <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset", type.tone)}>
            <TypeIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <DialogTitle className="text-lg leading-tight sm:text-xl">
              {isEdit ? `Edit ${type.label}` : `Add ${type.label}`}
            </DialogTitle>
            <DialogDescription className="mt-1 line-clamp-2 break-words">
              {isEdit
                ? `Updating “${record.title || record.name || record.shipName || "record"}”. Save to apply your changes.`
                : "Fill in the details below. Fields marked * are required."}
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50 px-5 py-5 sm:px-7 sm:py-6">
            {apiError && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            {allowTypeChoice && !isEdit && (
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <label htmlFor="record-type" className="mb-3 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Record type
                </label>
                {/* The select stays for keyboard/screen-reader users; the cards are the visual picker. */}
                <select
                  id="record-type"
                  value={typeKey}
                  onChange={(e) => changeType(e.target.value)}
                  className={cn(selectClass(), "sm:hidden")}
                >
                  {DOCUMENT_TYPES.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div role="radiogroup" aria-label="Record type" className="hidden gap-2 sm:grid sm:grid-cols-3 lg:grid-cols-5">
                  {DOCUMENT_TYPES.map((option) => {
                    const OptionIcon = option.icon
                    const active = option.key === typeKey
                    return (
                      <button
                        key={option.key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => changeType(option.key)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition",
                          active
                            ? "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500"
                            : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50",
                        )}
                      >
                        <OptionIcon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{option.shortLabel}</span>
                        {active && <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-blue-600" />}
                      </button>
                    )
                  })}
                </div>
              </section>
            )}

            {type.sections.map((section) => (
              <SectionCard key={`${typeKey}-${section.title}`} title={section.title}>
                {section.fields.map(renderField)}
              </SectionCard>
            ))}

            {type.hasFile && (
              <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <header className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                    <Paperclip className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-800">Document file</h3>
                  <span className="ml-auto text-xs text-slate-400">Optional</span>
                </header>

                <div className="space-y-3 p-5">
                  {hasExistingFile && !file && (
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">
                      <Paperclip className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="min-w-0 truncate">
                        Current file:{" "}
                        <a href={existingFileHref} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:underline">
                          {record.fileName || "Open file"}
                        </a>
                      </span>
                    </div>
                  )}

                  <label
                    htmlFor="record-file"
                    className={cn(
                      "flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-5 text-center transition hover:border-blue-400 hover:bg-blue-50/40 sm:flex-row sm:text-left",
                      errors.file ? "border-red-300 bg-red-50/40" : "border-slate-300 bg-slate-50/50",
                    )}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm ring-1 ring-slate-200">
                      <Upload className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-slate-800">
                        {hasExistingFile ? "Choose a new file to replace the current one" : "Choose a file to upload"}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">PDF, JPG or PNG · up to 5 MB</span>
                    </span>
                    <span className="inline-flex h-9 items-center rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm">
                      Browse files
                    </span>
                    <input ref={fileInput} id="record-file" type="file" accept={FILE_RULES.extensions.join(",")} className="sr-only" onChange={pickFile} />
                  </label>
                  {errors.file && <p className="error-message text-xs text-red-500">{errors.file}</p>}

                  {file && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm">
                      <span className="flex min-w-0 items-center gap-2 text-emerald-800">
                        <FileText className="h-4 w-4 shrink-0" />
                        <span className="truncate font-medium">{file.name}</span>
                        <span className="shrink-0 text-xs text-emerald-700">{formatBytes(file.size)}</span>
                      </span>
                      <button type="button" onClick={clearFile} className="rounded p-1 text-emerald-700 hover:bg-emerald-100" aria-label="Remove selected file">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse items-stretch gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="hidden text-xs text-slate-500 sm:block">
              <span className="text-red-500">*</span> Required field
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button type="button" className={buttonSecondary} onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className={cn(buttonPrimary, "sm:min-w-36")} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {saving ? "Saving..." : isEdit ? "Save changes" : "Add record"}
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
