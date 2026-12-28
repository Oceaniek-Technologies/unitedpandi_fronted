import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import CertificateList, { ResultBadge } from "../components/CertificateList"
import { CertificateFormDialog, CertificateStatusDialog } from "../components/CertificateDialogs"
import { buttonPrimary, PageHeader } from "../components/ui"
import { listCertificates } from "../lib/certificates"
import { formatDateTime, formatDay } from "../lib/format"

const STATUSES = ["Active", "Expiring soon", "Not yet valid", "Expired", "Suspended", "Revoked"]
const COLUMNS = ["Certificate no.", "Ship", "IMO no.", "Type", "Validity", "Status", "Actions"]
const action = "whitespace-nowrap font-medium text-blue-700 hover:underline"
const danger = "whitespace-nowrap font-medium text-red-600 hover:underline"

export default function CertificatesPage() {
  const [dialog, setDialog] = useState(null) // { form: true, certificate? } or { status, certificate }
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
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <button type="button" className={action} onClick={() => setDialog({ form: true, certificate: cert })}>
                  Edit
                </button>
                {cert.status === "Active" && (
                  <button type="button" className={danger} onClick={() => setDialog({ status: "Suspended", certificate: cert })}>
                    Suspend
                  </button>
                )}
                {cert.status === "Suspended" && (
                  <button type="button" className={action} onClick={() => setDialog({ status: "Active", certificate: cert })}>
                    Lift suspension
                  </button>
                )}
                {cert.status !== "Revoked" && (
                  <button type="button" className={danger} onClick={() => setDialog({ status: "Revoked", certificate: cert })}>
                    Revoke
                  </button>
                )}
                <Link className={action} to={`/dashboard/certificate-history?q=${encodeURIComponent(cert.certificateNumber)}`}>
                  History
                </Link>
              </div>
            </td>
          </tr>
        )}
      />

      {dialog?.form && <CertificateFormDialog certificate={dialog.certificate} onClose={close} onSaved={saved} />}
      {dialog?.status && (
        <CertificateStatusDialog certificate={dialog.certificate} status={dialog.status} onClose={close} onSaved={saved} />
      )}
    </>
  )
}
