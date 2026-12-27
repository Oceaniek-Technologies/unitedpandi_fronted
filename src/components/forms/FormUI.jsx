import { cn } from "@/lib/utils"
import { labelClass } from "./formStyles"

export function FormField({ label, htmlFor, required, error, children, className }) {
  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label htmlFor={htmlFor} className={labelClass}>
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {error && <p className="error-message text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function FormSection({ title, description, children, className }) {
  return (
    <section className={cn("space-y-5", className)}>
      {(title || description) && (
        <div className="border-b border-slate-200 pb-4">
          {title && <h3 className="text-base font-semibold text-slate-800">{title}</h3>}
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
      )}
      {children}
    </section>
  )
}

export function FormAlert({ type = "success", title, message }) {
  const styles =
    type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-red-200 bg-red-50 text-red-800"

  return (
    <div className={cn("mb-4 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm", styles)}>
      <div>
        <strong className="font-semibold">{title}</strong>
        {message && <span className="mt-0.5 block sm:inline sm:ml-1">{message}</span>}
      </div>
    </div>
  )
}
