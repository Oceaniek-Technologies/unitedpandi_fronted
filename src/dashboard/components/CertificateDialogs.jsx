import { useState } from "react"
import { Loader2 } from "lucide-react"
import toast from "react-hot-toast"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FormAlert, FormField } from "@/components/forms/FormUI"
import { inputClass, textareaClass } from "@/components/forms/formStyles"
import { changeCertificateStatus, deleteCertificate, saveCertificate } from "../lib/certificates"
import { formatDateTime, formatDay } from "../lib/format"
import { ResultBadge } from "./CertificateList"
import { buttonDanger, buttonPrimary, buttonSecondary } from "./ui"

const FIELDS = [
  { name: "insuranceType", label: "Insurance type", required: true, placeholder: "Type the insurance type" },
  { name: "certificateNumber", label: "Certificate no.", required: true, maxLength: 100 },
  { name: "imoNumber", label: "IMO no.", required: true, pattern: "[0-9]{7}", maxLength: 7, inputMode: "numeric", title: "7 digits" },
  { name: "shipName", label: "Ship name", required: true },
  { name: "shipOwner", label: "Ship owner", required: true, wide: true },
  { name: "address", label: "Address", required: true, multiline: true, maxLength: 1000 },
  { name: "insuranceDate", label: "Insurance date", required: true, type: "date" },
  { name: "validFrom", label: "Insurance validity from", required: true, type: "date" },
  { name: "validTo", label: "Insurance validity to", required: true, type: "date" },
  { name: "remarks", label: "Remarks", multiline: true, maxLength: 2000 },
]

const startValues = (certificate) =>
  Object.fromEntries(
    FIELDS.map(({ name, type }) => {
      const value = certificate?.[name] || ""
      return [name, type === "date" ? value.slice(0, 10) : value]
    }),
  )

/** Mount it only while open, so it always starts with fresh values. */
export function CertificateFormDialog({ certificate, onClose, onSaved }) {
  const [values, setValues] = useState(() => startValues(certificate))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const submit = async (event) => {
    event.preventDefault()
    if (values.validTo < values.validFrom) {
      setError("Insurance validity to cannot be before validity from.")
      return
    }
    setSaving(true)
    setError("")
    try {
      await saveCertificate(certificate?._id, values)
      toast.success(certificate ? "Certificate updated" : "Certificate added")
      onSaved()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{certificate ? "Edit certificate" : "Add certificate"}</DialogTitle>
          <DialogDescription>Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit}>
          {error && <FormAlert type="error" title="Not saved." message={error} />}
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ name, label, required, multiline, wide, type = "text", maxLength = 200, ...rest }) => {
              const id = `certificate-${name}`
              const props = {
                id,
                required,
                maxLength: type === "date" ? undefined : maxLength,
                value: values[name],
                onChange: (event) => setValues((prev) => ({ ...prev, [name]: event.target.value })),
              }
              return (
                <FormField key={name} label={label} htmlFor={id} required={required} className={multiline || wide ? "sm:col-span-2" : ""}>
                  {multiline ? (
                    <textarea {...props} rows={3} className={textareaClass()} />
                  ) : (
                    <input {...props} {...rest} type={type} className={inputClass()} />
                  )}
                </FormField>
              )
            })}
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className={buttonSecondary} onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={buttonPrimary} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Saving..." : "Save certificate"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const VIEW_ROWS = [
  ["Insurance type", (cert) => cert.insuranceType],
  ["Certificate no.", (cert) => cert.certificateNumber],
  ["IMO no.", (cert) => cert.imoNumber],
  ["Ship name", (cert) => cert.shipName],
  ["Ship owner", (cert) => cert.shipOwner],
  ["Address", (cert) => cert.address],
  ["Insurance date", (cert) => formatDay(cert.insuranceDate)],
  ["Valid from", (cert) => formatDay(cert.validFrom)],
  ["Valid to", (cert) => formatDay(cert.validTo)],
  ["Remarks", (cert) => cert.remarks],
]

export function CertificateViewDialog({ certificate, onClose, onEdit, onStatus }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>View certificate</DialogTitle>
          <DialogDescription>
            {certificate.certificateNumber} · {certificate.shipName}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <ResultBadge value={certificate.currentStatus} />
          {certificate.status !== "Active" && certificate.statusReason && (
            <p className="text-sm text-slate-500">
              {certificate.statusReason}
              {certificate.statusChangedAt ? ` (${formatDateTime(certificate.statusChangedAt)})` : ""}
            </p>
          )}
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          {VIEW_ROWS.map(([label, read]) => (
            <div key={label} className={label === "Address" || label === "Remarks" || label === "Ship owner" ? "sm:col-span-2" : ""}>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-900">{read(certificate) || "—"}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-2 flex flex-wrap justify-end gap-2">
          {certificate.status === "Active" && (
            <button type="button" className={buttonSecondary} onClick={() => onStatus("Suspended")}>
              Suspend
            </button>
          )}
          {certificate.status === "Suspended" && (
            <button type="button" className={buttonSecondary} onClick={() => onStatus("Active")}>
              Lift suspension
            </button>
          )}
          {certificate.status !== "Revoked" && (
            <button type="button" className={buttonDanger} onClick={() => onStatus("Revoked")}>
              Revoke
            </button>
          )}
          <button type="button" className={buttonSecondary} onClick={onClose}>
            Close
          </button>
          <button type="button" className={buttonPrimary} onClick={onEdit}>
            Edit
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function CertificateDeleteDialog({ certificate, onClose, onDeleted }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      await deleteCertificate(certificate._id)
      toast.success("Certificate deleted")
      onDeleted()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete certificate</DialogTitle>
          <DialogDescription>
            {certificate.certificateNumber} · {certificate.shipName}. This removes the certificate from the website. The change is kept in history.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit}>
          {error && <FormAlert type="error" title="Not deleted." message={error} />}
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" className={buttonSecondary} onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={buttonDanger} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Deleting..." : "Delete"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const STATUS_TEXT = {
  Suspended: { title: "Suspend certificate", button: "Suspend", note: "The public page will show it as Suspended. You can lift the suspension later." },
  Revoked: { title: "Revoke certificate", button: "Revoke", note: "The public page will show it as Revoked. This is permanent and cannot be undone." },
  Active: { title: "Lift suspension", button: "Lift suspension", note: "The certificate will follow its validity dates again." },
}

export function CertificateStatusDialog({ certificate, status, onClose, onSaved }) {
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const text = STATUS_TEXT[status]

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      await changeCertificateStatus(certificate._id, status, reason)
      toast.success("Status changed")
      onSaved()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>
            {certificate.certificateNumber} · {certificate.shipName}. {text.note}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit}>
          {error && <FormAlert type="error" title="Not changed." message={error} />}
          <FormField label="Reason" htmlFor="certificate-reason" required>
            <textarea
              id="certificate-reason"
              required
              maxLength={1000}
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className={textareaClass()}
            />
          </FormField>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className={buttonSecondary} onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={status === "Active" ? buttonPrimary : buttonDanger} disabled={saving || !reason.trim()}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {text.button}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
