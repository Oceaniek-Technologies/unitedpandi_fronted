"use client"

import { Button } from "@/components/ui/button"
import { Edit, Trash2, Download, Calendar, Flag, User, Award, Book, Ship, FileText } from "lucide-react"
import { format } from "date-fns"
import { useSelector } from "react-redux"
import { fileHref } from "../utils/fileUrl"

const formatDate = (dateString) => {
  if (!dateString) return "—"
  try {
    return format(new Date(dateString), "dd MMM yyyy")
  } catch {
    return "—"
  }
}

const TYPE_LABELS = {
  coc: "Certificate of Competency",
  ibc: "IBC Document",
  seaman: "Seaman Document",
  "special-certification": "Special Certification",
  "vessel-certification": "Vessel Certification",
}

function DetailItem({ icon: Icon, label, value }) {
  if (value === undefined || value === null || value === "") return null
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
      <div className="flex items-start gap-2.5">
        {Icon && (
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-400 ring-1 ring-slate-200">
            <Icon className="h-4 w-4" />
          </span>
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-0.5 break-words text-sm font-medium text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default function DocumentDetails({ document, onEdit, onDelete }) {
  const { user } = useSelector((state) => state.auth)
  const isAdmin = Boolean(user?.isAdmin && localStorage.getItem("token"))

  const handleDownload = () => {
    if (document.fileUrl) {
      window.open(fileHref(document.fileUrl), "_blank")
    }
  }

  const title = document.shipName || document.name || "Document"

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            {TYPE_LABELS[document.docType] || "Document"}
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{title}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {document.fileUrl && (
            <Button variant="secondary" size="sm" className="rounded-lg" onClick={handleDownload}>
              <Download className="mr-1.5 h-4 w-4" /> Open file
            </Button>
          )}
          {isAdmin && onEdit && (
            <Button size="sm" className="rounded-lg bg-blue-600 hover:bg-blue-700" onClick={onEdit}>
              <Edit className="mr-1.5 h-4 w-4" /> Edit
            </Button>
          )}
          {isAdmin && onDelete && (
            <Button variant="destructive" size="sm" className="rounded-lg" onClick={onDelete}>
              <Trash2 className="mr-1.5 h-4 w-4" /> Delete
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DetailItem icon={FileText} label="Certificate number" value={document.certificateNumber} />
        <DetailItem icon={Award} label="Rank" value={document.rank} />
        <DetailItem icon={Book} label="Seaman book" value={document.seamanBook} />
        <DetailItem icon={User} label="Nationality" value={document.nationality} />
        <DetailItem icon={Flag} label="Flag" value={document.flag} />
        <DetailItem label="Course" value={document.course} />
        <DetailItem label="Regulation" value={document.regulation} />
        <DetailItem icon={Calendar} label="Issue date" value={(document.issueDate || document.dateOfIssue) ? formatDate(document.issueDate || document.dateOfIssue) : null} />
        <DetailItem icon={Calendar} label="Expiry date" value={(document.expiryDate || document.validTill) ? formatDate(document.expiryDate || document.validTill) : null} />
        <DetailItem label="Status" value={document.status} />
        <DetailItem label="Date of birth" value={document.dateOfBirth ? formatDate(document.dateOfBirth) : null} />
      </div>

      {document.docType === "vessel-certification" && (
        <div className="space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Ship className="h-4 w-4 text-slate-400" />
            Vessel details
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem label="Ship name" value={document.shipName} />
            <DetailItem label="IMO number" value={document.imoNumber} />
            <DetailItem label="Port of registry" value={document.portOfRegistry} />
            <DetailItem label="Call sign" value={document.callSign} />
            <DetailItem label="Gross tonnage" value={document.grossTonnage} />
            <DetailItem label="MMSI number" value={document.mmsiNo} />
          </div>
        </div>
      )}

      {document.fileName && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Attached file</p>
          <p className="mt-1 text-sm font-medium text-slate-800">{document.fileName}</p>
        </div>
      )}
    </div>
  )
}
