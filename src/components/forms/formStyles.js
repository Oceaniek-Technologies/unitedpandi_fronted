import { cn } from "@/lib/utils"

export const labelClass = "block text-xs font-semibold uppercase tracking-wider text-slate-500"

export const inputClass = (hasError = false) =>
  cn(
    "h-9 w-full rounded-md border bg-white px-3 text-sm text-slate-900 shadow-sm transition-all placeholder:text-slate-400",
    "hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20",
    hasError ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200",
  )

export const textareaClass = (hasError = false) =>
  cn(inputClass(hasError), "min-h-[72px] resize-y py-2")

export const dateTriggerClass = (hasError = false) =>
  cn(inputClass(hasError), "flex cursor-pointer items-center")

export const selectClass = (hasError = false) => inputClass(hasError)

export const fileTriggerClass = () =>
  cn(
    inputClass(),
    "flex cursor-pointer items-center justify-between text-sm font-medium text-slate-700 hover:bg-slate-50",
  )
