import { Award, BadgeCheck, BookUser, Briefcase, Ship } from "lucide-react"

/**
 * Describes every record type the dashboard manages.
 * Each type maps to an API route that already exists:
 *   POST /api/<endpoint>, PUT /api/<endpoint>/:id, DELETE /api/<endpoint>/:id
 * (create/update/delete are admin-only on the server).
 *
 * submitAs: "multipart" -> FormData (these routes use Multer, optional file)
 *           "json"      -> JSON body (vessel route has no file upload)
 */

const text = (name, label, extra = {}) => ({ name, label, type: "text", ...extra })
const date = (name, label, extra = {}) => ({ name, label, type: "date", ...extra })

const holderFields = [
  text("name", "Name", { required: true, placeholder: "Full name" }),
  text("rank", "Rank", { placeholder: "e.g. Master, Chief Officer" }),
  text("seamanBook", "Seaman Book", { placeholder: "Seaman book number" }),
  text("flag", "Flag", { placeholder: "Flag state" }),
]

export const DOCUMENT_TYPES = [
  {
    key: "coc",
    summaryKey: "coc",
    label: "Certificate of Competency",
    shortLabel: "CoC",
    pluralLabel: "Certificates of Competency",
    navLabel: "CoC Certificates",
    description: "Seafarer certificates of competency.",
    icon: Award,
    tone: "bg-blue-50 text-blue-700 ring-blue-100",
    bar: "bg-blue-500",
    hasFile: true,
    submitAs: "multipart",
    expiryField: "expiryDate",
    sections: [
      {
        title: "Certificate",
        fields: [
          text("certificateNumber", "Certificate / Reg. No", { placeholder: "Certificate number" }),
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["Valid", "Expired", "Suspended", "Revoked"],
            placeholder: "Select status",
          },
        ],
      },
      {
        title: "Holder",
        fields: [
          text("name", "Name", { required: true, placeholder: "Full name" }),
          date("dateOfBirth", "Date of Birth"),
          text("nationality", "Nationality", { placeholder: "Nationality" }),
          text("rank", "Rank", { placeholder: "e.g. Master, Chief Officer" }),
        ],
      },
      {
        title: "Qualification",
        fields: [
          text("course", "Course", { placeholder: "Course" }),
          text("regulation", "Regulation", { placeholder: "Regulation" }),
          text("seamanBook", "Seaman Book", { placeholder: "Seaman book number" }),
          text("flag", "Flag", { placeholder: "Flag state" }),
        ],
      },
      {
        title: "Validity",
        fields: [date("issueDate", "Issue Date"), date("expiryDate", "Expiry Date")],
      },
    ],
    secondary: (d) => d.certificateNumber || "",
    details: (d) => [d.rank, d.nationality].filter(Boolean),
  },
  {
    key: "ibc",
    summaryKey: "ibc",
    label: "IBC Document",
    shortLabel: "IBC",
    pluralLabel: "IBC Documents",
    description: "International Business Company documents.",
    icon: Briefcase,
    tone: "bg-violet-50 text-violet-700 ring-violet-100",
    bar: "bg-violet-500",
    hasFile: true,
    submitAs: "multipart",
    expiryField: "expiryDate",
    sections: [
      { title: "Holder", fields: holderFields },
      {
        title: "Qualification",
        fields: [
          text("course", "Course", { placeholder: "Course" }),
          text("regulation", "Regulation", { placeholder: "Regulation" }),
        ],
      },
      { title: "Validity", fields: [date("expiryDate", "Expiry Date")] },
    ],
    secondary: (d) => (d.seamanBook ? `Book ${d.seamanBook}` : ""),
    details: (d) => [d.rank, d.flag].filter(Boolean),
  },
  {
    key: "seaman",
    summaryKey: "seaman",
    label: "Seaman Document",
    shortLabel: "Seaman",
    pluralLabel: "Seaman Documents",
    description: "Seaman identity record books and documents.",
    icon: BookUser,
    tone: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    bar: "bg-cyan-500",
    hasFile: true,
    submitAs: "multipart",
    expiryField: "expiryDate",
    sections: [
      { title: "Holder", fields: holderFields },
      {
        title: "Qualification",
        fields: [
          text("course", "Course", { placeholder: "Course" }),
          text("regulation", "Regulation", { placeholder: "Regulation" }),
        ],
      },
      { title: "Validity", fields: [date("expiryDate", "Expiry Date")] },
    ],
    secondary: (d) => (d.seamanBook ? `Book ${d.seamanBook}` : ""),
    details: (d) => [d.rank, d.flag].filter(Boolean),
  },
  {
    key: "special-certification",
    summaryKey: "specialCertification",
    label: "Special Certification",
    shortLabel: "Special",
    pluralLabel: "Special Certifications",
    description: "Special endorsements and certifications.",
    icon: BadgeCheck,
    tone: "bg-orange-50 text-orange-700 ring-orange-100",
    bar: "bg-orange-500",
    hasFile: true,
    submitAs: "multipart",
    expiryField: "expiryDate",
    sections: [
      { title: "Holder", fields: holderFields },
      {
        title: "Qualification",
        fields: [
          text("course", "Course", { placeholder: "Course" }),
          text("regulation", "Regulation", { placeholder: "Regulation" }),
        ],
      },
      { title: "Validity", fields: [date("expiryDate", "Expiry Date")] },
    ],
    secondary: (d) => (d.seamanBook ? `Book ${d.seamanBook}` : ""),
    details: (d) => [d.rank, d.flag].filter(Boolean),
  },
  {
    key: "vessel-certification",
    summaryKey: "vesselCertification",
    label: "Vessel Certification",
    shortLabel: "Vessel",
    pluralLabel: "Vessel Certifications",
    description: "Ship and vessel registration certificates.",
    icon: Ship,
    tone: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    bar: "bg-indigo-500",
    hasFile: false,
    submitAs: "json",
    expiryField: "validTill",
    sections: [
      {
        title: "Vessel",
        fields: [
          text("shipName", "Ship Name", { required: true, placeholder: "Ship name" }),
          text("name", "Name", { required: true, placeholder: "Name" }),
          text("imoNumber", "IMO Number", { placeholder: "7-digit IMO number", pattern: /^\d{7}$/, patternMessage: "IMO number must be 7 digits" }),
          text("portOfRegistry", "Port of Registry", { placeholder: "Port of registry" }),
          text("callSign", "Call Sign", { placeholder: "Call sign" }),
          text("grossTonnage", "Gross Tonnage", { placeholder: "Gross tonnage" }),
          text("mmsiNo", "MMSI No", { placeholder: "MMSI number" }),
        ],
      },
      {
        title: "Certificate",
        fields: [
          text("certificateNumber", "Certificate Number", { placeholder: "Certificate number" }),
          date("dateOfIssue", "Date of Issue"),
          date("validTill", "Valid Till"),
          { name: "remark", label: "Remark", type: "textarea", full: true, placeholder: "Any remarks" },
        ],
      },
    ],
    secondary: (d) => d.name || "",
    details: (d) => [d.imoNumber ? `IMO ${d.imoNumber}` : "", d.portOfRegistry].filter(Boolean),
  },
].map((type) => ({
  ...type,
  fields: type.sections.flatMap((section) => section.fields),
}))

export const DOCUMENT_TYPE_BY_KEY = Object.fromEntries(DOCUMENT_TYPES.map((t) => [t.key, t]))

// Date pairs that must stay in order (start <= end).
export const DATE_ORDER_RULES = {
  coc: { start: "issueDate", end: "expiryDate", message: "Expiry date cannot be before issue date" },
  "vessel-certification": { start: "dateOfIssue", end: "validTill", message: "Valid till date cannot be before date of issue" },
}

export const FILE_RULES = {
  extensions: [".pdf", ".jpg", ".jpeg", ".png"],
  maxBytes: 5 * 1024 * 1024, // same limit as the server (uploadMiddleware.js)
}
