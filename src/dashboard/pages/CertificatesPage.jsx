import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import CertificateList, { ResultBadge } from "../components/CertificateList"
import {
  CertificateDeleteDialog,
  CertificateFormDialog,
  CertificateStatusDialog,
  CertificateViewDialog,
} from "../components/CertificateDialogs"
import { buttonPrimary, PageHeader } from "../components/ui"
import { listCertificates } from "../lib/certificates"
import { formatDateTime, formatDay } from "../lib/format"

const STATUSES = ["Active", "Expiring soon", "Not yet valid", "Expired", "Suspended", "Revoked"]
const COLUMNS = ["Certificate no.", "Ship", "IMO no.", "Type", "Validity", "Status", "Actions"]
const actionBtn =
  "inline-flex h-8 items-center rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
const dangerBtn =
  "inline-flex h-8 items-center rounded-md border border-red-200 bg-white px-2.5 text-xs font-medium text-red-600 hover:bg-red-50"

export default function CertificatesPage() {
  const [dialog, setDialog] = useState(null) // { view|form|delete: true, certificate? } or { status, certificate }
  const [refreshKey, setRefreshKey] = useState(0)

  const close = () => setDialog(null)
  const saved = () => {
    close()
    setRefreshKey((key) => key + 1)
  }

  return (
    <>
      <PageHeader
        title="Insurance certificates"
        description="Ship insurance certificates that visitors can verify on the website."
        actions={
          <button type="button" className={buttonPrimary} onClick={() => setDialog({ form: true })}>
            <Plus className="h-4 w-4" /> Add certificate
          </button>
        }
      />

      <CertificateList
        load={listCertificates}
        columns={COLUMNS}
        statuses={STATUSES}
        refreshKey={refreshKey}
        placeholder="Certificate no., IMO no. or ship name"
        emptyText="Add the first certificate to make it available on the website."
        renderRow={(cert) => (
          <tr key={cert._id} className="align-top">
            <td className="px-4 py-3 font-semibold text-slate-900">{cert.certificateNumber}</td>
            <td className="px-4 py-3">
              <p className="text-slate-900">{cert.shipName}</p>
              <p className="text-xs text-slate-500">{cert.shipOwner}</p>
            </td>
            <td className="px-4 py-3 tabular-nums">{cert.imoNumber}</td>
            <td className="px-4 py-3">{cert.insuranceType}</td>
            <td className="whitespace-nowrap px-4 py-3">
              {formatDay(cert.validFrom)} – {formatDay(cert.validTo)}
            </td>
            <td className="px-4 py-3">
              <ResultBadge value={cert.currentStatus} />
              {cert.status !== "Active" && (
                <p className="mt-1 max-w-[220px] break-words text-xs text-slate-500">
                  {cert.statusReason} ({formatDateTime(cert.statusChangedAt)})
                </p>
              )}
            </td>
            <td className="px-4 py-3">
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className={actionBtn} onClick={() => setDialog({ view: true, certificate: cert })}>
                  View
                </button>
                <button type="button" className={actionBtn} onClick={() => setDialog({ form: true, certificate: cert })}>
                  Edit
                </button>
                <Link className={actionBtn} to={`/dashboard/certificate-history?q=${encodeURIComponent(cert.certificateNumber)}`}>
                  History
                </Link>
                <button type="button" className={dangerBtn} onClick={() => setDialog({ delete: true, certificate: cert })}>
                  Delete
                </button>
              </div>
            </td>
          </tr>
        )}
      />

      {dialog?.view && (
        <CertificateViewDialog
          certificate={dialog.certificate}
          onClose={close}
          onEdit={() => setDialog({ form: true, certificate: dialog.certificate })}
          onStatus={(status) => setDialog({ status, certificate: dialog.certificate })}
        />
      )}
      {dialog?.form && <CertificateFormDialog certificate={dialog.certificate} onClose={close} onSaved={saved} />}
      {dialog?.delete && (
        <CertificateDeleteDialog certificate={dialog.certificate} onClose={close} onDeleted={saved} />
      )}
      {dialog?.status && (
        <CertificateStatusDialog certificate={dialog.certificate} status={dialog.status} onClose={close} onSaved={saved} />
      )}
    </>
  )
}
