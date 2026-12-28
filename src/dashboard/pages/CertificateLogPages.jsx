import CertificateList, { ResultBadge } from "../components/CertificateList"
import { PageHeader } from "../components/ui"
import { listActivity, listHistory } from "../lib/certificates"
import { formatDateTime } from "../lib/format"

export function VerificationActivityPage() {
  return (
    <>
      <PageHeader title="Verification activity" description="Every certificate lookup made on the public website." />
      <CertificateList
        load={listActivity}
        columns={["Time", "Searched for", "Result"]}
        placeholder="Certificate no. or IMO no."
        emptyText="Lookups from the Verify Certificate page will appear here."
        renderRow={(row) => (
          <tr key={row._id}>
            <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(row.createdAt)}</td>
            <td className="break-all px-4 py-3 font-semibold text-slate-900">{row.certificateNumber}</td>
            <td className="px-4 py-3">
              <ResultBadge value={row.result} />
            </td>
          </tr>
        )}
      />
    </>
  )
}

export function CertificateHistoryPage() {
  return (
    <>
      <PageHeader title="Change history" description="Who changed which certificate, and when." />
      <CertificateList
        load={listHistory}
        columns={["Time", "Certificate no.", "Action", "Admin", "Details"]}
        placeholder="Certificate no."
        emptyText="Changes made by admins will appear here."
        renderRow={(row) => (
          <tr key={row._id} className="align-top">
            <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(row.createdAt)}</td>
            <td className="break-all px-4 py-3 font-semibold text-slate-900">{row.certificateNumber}</td>
            <td className="px-4 py-3">{row.action}</td>
            <td className="px-4 py-3">
              <p className="text-slate-900">{row.adminName}</p>
              <p className="text-xs text-slate-500">{row.adminEmail}</p>
            </td>
            <td className="space-y-1 break-words px-4 py-3 text-slate-600">
              {row.reason && <p>Reason: {row.reason}</p>}
              {row.changes.map((change) => (
                <p key={change.field}>
                  <span className="font-medium text-slate-800">{change.field}:</span> {change.from || "(empty)"} → {change.to || "(empty)"}
                </p>
              ))}
            </td>
          </tr>
        )}
      />
    </>
  )
}
