"use client"

import { useState } from "react"
import { useSelector } from "react-redux"
import {
  Search,
  FileText,
  Filter,
  Loader2,
  Edit,
  Eye,
  Trash2,
  ShieldCheck,
  Ship,
  Award,
  BookOpen,
  BadgeCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { format } from "date-fns"
import DocumentDetails from "../search/document-details"
import EditDocumentForm from "../search/edit-document-form"
import API_URL from "../content.js"
import { authFetch } from "../utils/session.js"
import toast from "react-hot-toast"

const DOCUMENT_TYPES = [
  { value: "all", label: "All documents", short: "All" },
  { value: "coc", label: "Certificate of Competency", short: "CoC" },
  { value: "ibc", label: "IBC Documents", short: "IBC" },
  { value: "seaman", label: "Seaman Documents", short: "Seaman" },
  { value: "special-certification", label: "Special Certifications", short: "Special" },
  { value: "vessel-certification", label: "Vessel Certifications", short: "Vessel" },
]

const TYPE_META = {
  coc: { icon: Award, tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  ibc: { icon: FileText, tone: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  seaman: { icon: BookOpen, tone: "bg-cyan-50 text-cyan-700 ring-cyan-200" },
  "special-certification": { icon: BadgeCheck, tone: "bg-violet-50 text-violet-700 ring-violet-200" },
  "vessel-certification": { icon: Ship, tone: "bg-sky-50 text-sky-700 ring-sky-200" },
}

const formatDate = (dateString) => {
  if (!dateString) return null
  try {
    return format(new Date(dateString), "dd MMM yyyy")
  } catch {
    return null
  }
}

const expiryTone = (dateString) => {
  if (!dateString) return { label: "No expiry", className: "bg-slate-100 text-slate-600" }
  const days = Math.floor((new Date(dateString).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000)
  if (Number.isNaN(days)) return { label: "No expiry", className: "bg-slate-100 text-slate-600" }
  if (days < 0) return { label: "Expired", className: "bg-red-50 text-red-700" }
  if (days <= 30) return { label: "Expiring soon", className: "bg-amber-50 text-amber-800" }
  return { label: "Valid", className: "bg-emerald-50 text-emerald-700" }
}

const displayTitle = (doc) => doc.shipName || doc.name || "Untitled record"
const expiryValue = (doc) => doc.expiryDate || doc.validTill || null

const displaySubtitle = (doc) =>
  [doc.certificateNumber, doc.rank, doc.seamanBook, doc.imoNumber && `IMO ${doc.imoNumber}`, doc.flag]
    .filter(Boolean)
    .slice(0, 2)
    .join(" · ")

export default function DocumentSearch() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const { user } = useSelector((state) => state.auth)
  const isAdmin = Boolean(user?.isAdmin && localStorage.getItem("token"))

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setHasSearched(true)
    setSearchResults([])

    try {
      if (selectedType === "all") {
        const results = await Promise.all([
          fetchDocuments("coc", searchQuery),
          fetchDocuments("ibc", searchQuery),
          fetchDocuments("seaman", searchQuery),
          fetchDocuments("special-certification", searchQuery),
          fetchDocuments("vessel-certification", searchQuery),
        ])

        const combinedResults = results.flat().map((doc) => ({
          ...doc,
          docType: getDocTypeFromEndpoint(doc._endpoint),
        }))

        setSearchResults(combinedResults)
      } else {
        const results = await fetchDocuments(selectedType, searchQuery)
        setSearchResults(results.map((doc) => ({ ...doc, docType: selectedType })))
      }
    } catch (error) {
      console.error("Search error:", error)
      toast.error("Search failed. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  const getDocTypeFromEndpoint = (endpoint) => {
    if (!endpoint) return "unknown"
    if (endpoint.includes("coc")) return "coc"
    if (endpoint.includes("ibc")) return "ibc"
    if (endpoint.includes("seaman")) return "seaman"
    if (endpoint.includes("special-certification")) return "special-certification"
    if (endpoint.includes("vessel-certification")) return "vessel-certification"
    return "unknown"
  }

  const fetchDocuments = async (type, query) => {
    try {
      const response = await fetch(`${API_URL}/${type}/search?query=${encodeURIComponent(query)}`)

      if (!response.ok) {
        throw new Error(`Error searching ${type}: ${response.statusText}`)
      }

      const data = await response.json()
      const rows = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []

      return rows.map((doc) => ({
        ...doc,
        _endpoint: type,
      }))
    } catch (error) {
      console.error(`Error fetching ${type}:`, error)
      return []
    }
  }

  const handleViewDocument = (document) => {
    setSelectedDocument(document)
    setIsEditMode(false)
  }

  const handleEditDocument = (document) => {
    setSelectedDocument(document)
    setIsEditMode(true)
  }

  const handleDeleteDocument = async (document) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return
    }

    try {
      const response = await authFetch(`${API_URL}/${document.docType}/${document._id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.message || "Failed to delete document")
      }

      setSearchResults(searchResults.filter((doc) => doc._id !== document._id))

      if (selectedDocument && selectedDocument._id === document._id) {
        setSelectedDocument(null)
      }
      toast.success("Document deleted")
    } catch (error) {
      console.error("Delete error:", error)
      toast.error(error.message || "Failed to delete document")
    }
  }

  const handleDocumentUpdated = (updatedDoc) => {
    const docType = selectedDocument?.docType || updatedDoc.docType

    setSearchResults((prevResults) =>
      prevResults.map((doc) =>
        doc._id === updatedDoc._id ? { ...updatedDoc, docType: docType || doc.docType } : doc,
      ),
    )

    setSelectedDocument({ ...updatedDoc, docType: docType || updatedDoc.docType })
    setIsEditMode(false)
  }

  return (
    <div className="bg-brand-mist">
      <div className="border-b border-slate-200 bg-white">
        <div className="page-shell pb-10 pt-10">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-navy">
              <ShieldCheck className="h-3.5 w-3.5" />
              Document verification
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-brand-deep sm:text-4xl">Verify documents</h1>
            <p className="mt-2 text-base text-slate-600">
              Search by name, certificate number, or other details to confirm a record in the registry.
            </p>
          </div>

          <form
            className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 shadow-sm sm:p-4"
            onSubmit={(e) => {
              e.preventDefault()
              handleSearch()
            }}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="search"
                  placeholder="Name, certificate number, IMO, seaman book…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 rounded-xl border-slate-200 bg-white pl-10 text-base shadow-none focus-visible:ring-brand-navy/20"
                />
              </div>

              <div className="w-full lg:w-64">
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-white">
                    <div className="flex items-center gap-2 truncate">
                      <Filter className="h-4 w-4 shrink-0 text-slate-400" />
                      <SelectValue placeholder="All documents" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                className="h-12 shrink-0 rounded-xl bg-brand-navy px-6 text-sm font-semibold hover:bg-brand-deep"
                disabled={isSearching || !searchQuery.trim()}
              >
                {isSearching ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching…
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="page-shell py-8">
        {isSearching && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-navy" />
            <p className="mt-3 text-sm font-medium text-slate-700">Searching the registry…</p>
          </div>
        )}

        {!isSearching && !hasSearched && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-navy/10 text-brand-navy">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Start a search</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Enter a name or certificate detail above to look up matching records.
            </p>
          </div>
        )}

        {!isSearching && hasSearched && searchResults.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FileText className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No documents found</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Try a different name, certificate number, or document type.
            </p>
          </div>
        )}

        {!isSearching && searchResults.length > 0 && (
          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">Search results</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {searchResults.length} {searchResults.length === 1 ? "record" : "records"} matching “{searchQuery.trim()}”
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {searchResults.map((doc) => {
                const meta = TYPE_META[doc.docType] || { icon: FileText, tone: "bg-slate-100 text-slate-600 ring-slate-200" }
                const TypeIcon = meta.icon
                const typeLabel = DOCUMENT_TYPES.find((t) => t.value === doc.docType)?.short || doc.docType
                const expiry = expiryTone(expiryValue(doc))
                const expiryDate = formatDate(expiryValue(doc))

                return (
                  <li key={`${doc.docType}-${doc._id}`}>
                    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md sm:p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <button
                          type="button"
                          onClick={() => handleViewDocument(doc)}
                          className="flex min-w-0 flex-1 items-start gap-3.5 text-left"
                        >
                          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${meta.tone}`}>
                            <TypeIcon className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="truncate text-base font-semibold text-slate-900">{displayTitle(doc)}</span>
                              <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${meta.tone}`}>
                                {typeLabel}
                              </span>
                            </span>
                            {displaySubtitle(doc) && (
                              <span className="mt-1 block truncate text-sm text-slate-500">{displaySubtitle(doc)}</span>
                            )}
                            <span className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                              <span className={`rounded-full px-2.5 py-1 font-semibold ${expiry.className}`}>{expiry.label}</span>
                              {expiryDate && <span className="text-slate-500">Expires {expiryDate}</span>}
                              {doc.nationality && <span className="text-slate-500">{doc.nationality}</span>}
                              {doc.course && <span className="text-slate-500">{doc.course}</span>}
                            </span>
                          </span>
                        </button>

                        <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="rounded-lg"
                            onClick={() => handleViewDocument(doc)}
                          >
                            <Eye className="mr-1.5 h-4 w-4" />
                            View
                          </Button>

                          {isAdmin && (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-lg"
                                onClick={() => handleEditDocument(doc)}
                              >
                                <Edit className="mr-1.5 h-4 w-4" />
                                Edit
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-lg border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                onClick={() => handleDeleteDocument(doc)}
                              >
                                <Trash2 className="mr-1.5 h-4 w-4" />
                                Delete
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>

      <Dialog open={!!selectedDocument} onOpenChange={(open) => !open && setSelectedDocument(null)}>
        <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit document" : "Document details"}</DialogTitle>
            <DialogDescription>
              {isEditMode ? "Update the document information below." : "Full record information from the registry."}
            </DialogDescription>
          </DialogHeader>

          {selectedDocument && !isEditMode && (
            <DocumentDetails
              document={selectedDocument}
              onEdit={isAdmin ? () => setIsEditMode(true) : null}
              onDelete={
                isAdmin
                  ? () => {
                      handleDeleteDocument(selectedDocument)
                      setSelectedDocument(null)
                    }
                  : null
              }
            />
          )}

          {selectedDocument && isEditMode && isAdmin && (
            <EditDocumentForm
              document={selectedDocument}
              onCancel={() => setIsEditMode(false)}
              onUpdate={handleDocumentUpdated}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
