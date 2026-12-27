"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, File, Upload, Calendar, X, AlertCircle } from "lucide-react"
import API_URL from "../content.js"
import { authFetch } from "../utils/session.js"
import toast from "react-hot-toast"

const currentYear = new Date().getFullYear()
const yearOptions = Array.from({ length: 81 }, (_, index) => String(currentYear + 20 - index))

function updateDateYear(dateValue, year) {
    if (!year) return dateValue
    const baseDate = dateValue ? new Date(`${dateValue}T00:00:00`) : new Date()
    if (Number.isNaN(baseDate.getTime())) return dateValue
    baseDate.setFullYear(Number(year))
    return format(baseDate, "yyyy-MM-dd")
}

function DateInputWithYearSelect({ name, label, value, onChange, onYearChange }) {
    const selectedYear = value ? value.slice(0, 4) : undefined

    return (
        <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {label}
            </label>
            <div className="grid grid-cols-[1fr_110px] gap-2">
                <input
                    type="date"
                    name={name}
                    value={value || ""}
                    onChange={onChange}
                    className="flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    style={{ colorScheme: "light dark" }}
                />
                <Select value={selectedYear} onValueChange={(year) => onYearChange(name, year)}>
                    <SelectTrigger className="h-9 w-full">
                        <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent className="z-[200] max-h-64">
                        {yearOptions.map((year) => (
                            <SelectItem key={year} value={year}>
                                {year}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}

export default function EditDocumentForm({ document, onCancel, onUpdate }) {
    const docType = document.docType || "coc"

    const [formData, setFormData] = useState({
        ...document,
        dateOfBirth: document.dateOfBirth ? formatDateForInput(document.dateOfBirth) : "",
        issueDate: document.issueDate ? formatDateForInput(document.issueDate) : "",
        expiryDate: document.expiryDate ? formatDateForInput(document.expiryDate) : "",
        dateOfIssue: document.dateOfIssue ? formatDateForInput(document.dateOfIssue) : "",
        validTill: document.validTill ? formatDateForInput(document.validTill) : "",
    })

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [file, setFile] = useState(null)
    const [fileName, setFileName] = useState("")

    // Format date for input field (YYYY-MM-DD)
    function formatDateForInput(dateString) {
        if (!dateString) return ""
        try {
            const date = new Date(dateString)
            return format(date, "yyyy-MM-dd")
        } catch {
            return ""
        }
    }

    // Handle input change
    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSelectChange = (name, value) => {
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleYearChange = (name, year) => {
        setFormData((prev) => ({
            ...prev,
            [name]: updateDateYear(prev[name], year),
        }))
    }

    // Handle file change
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0]
            setFile(selectedFile)
            setFileName(selectedFile.name)
        }
    }

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.name) {
            toast.error("Name is required")
            return
        }

        if (docType === "vessel-certification" && !formData.shipName) {
            toast.error("Ship Name is required")
            return
        }

        setIsSubmitting(true)

        try {
            if (docType === "vessel-certification") {
                // Submit as JSON because the backend Vessel route does not have Multer multipart parsing middleware!
                const submitData = {}
                Object.keys(formData).forEach((key) => {
                    if (!["_endpoint", "docType", "__v", "createdAt", "updatedAt"].includes(key)) {
                        if (["dateOfIssue", "validTill"].includes(key)) {
                            submitData[key] = formData[key] ? new Date(formData[key]).toISOString() : null
                        } else if (formData[key] !== null && formData[key] !== undefined) {
                            submitData[key] = formData[key]
                        }
                    }
                })

                const response = await authFetch(`${API_URL}/${docType}/${document._id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(submitData),
                })

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}))
                    throw new Error(errorData.message || `Error updating document: ${response.statusText}`)
                }

                const result = await response.json()
                toast.success("Vessel Certification updated successfully!")
                onUpdate(result.data || result)
            } else {
                // Submit as FormData (multipart/form-data) because all other routes use Multer upload middleware
                const submitData = new FormData()

                // Add all form fields
                Object.keys(formData).forEach((key) => {
                    // Skip internal metadata/read-only fields
                    if (!["_endpoint", "docType", "__v", "createdAt", "updatedAt", "fileUrl", "fileName"].includes(key)) {
                        // Handle date fields specifically to send in proper format or empty string
                        if (["dateOfBirth", "issueDate", "expiryDate", "dateOfIssue", "validTill"].includes(key)) {
                            if (formData[key]) {
                                submitData.append(key, new Date(formData[key]).toISOString())
                            } else {
                                submitData.append(key, "") // Send empty string if cleared
                            }
                        } else if (formData[key] !== null && formData[key] !== undefined) {
                            submitData.append(key, formData[key])
                        }
                    }
                })

                // Add new file if selected
                if (file) {
                    submitData.append("file", file)
                }

                // Send request to update document
                const response = await authFetch(`${API_URL}/${docType}/${document._id}`, {
                    method: "PUT",
                    body: submitData,
                })

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}))
                    throw new Error(errorData.message || `Error updating document: ${response.statusText}`)
                }

                const result = await response.json()
                toast.success("Document updated successfully!")
                onUpdate(result.data || result)
            }
        } catch (error) {
            console.error(error)
            toast.error(error.message || "Failed to update document")
        } finally {
            setIsSubmitting(false)
        }
    }

    const renderFields = () => {
        if (docType === "vessel-certification") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Name *</label>
                        <Input type="text" name="name" value={formData.name || ""} onChange={handleChange} placeholder="Enter name" required className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Ship Name *</label>
                        <Input type="text" name="shipName" value={formData.shipName || ""} onChange={handleChange} placeholder="Enter ship name" required className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">IMO Number</label>
                        <Input type="text" name="imoNumber" value={formData.imoNumber || ""} onChange={handleChange} placeholder="Enter 7-digit IMO number" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Port of Registry</label>
                        <Input type="text" name="portOfRegistry" value={formData.portOfRegistry || ""} onChange={handleChange} placeholder="Enter port of registry" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Call Sign</label>
                        <Input type="text" name="callSign" value={formData.callSign || ""} onChange={handleChange} placeholder="Enter call sign" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Gross Tonnage</label>
                        <Input type="text" name="grossTonnage" value={formData.grossTonnage || ""} onChange={handleChange} placeholder="Enter gross tonnage" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">MMSI Number</label>
                        <Input type="text" name="mmsiNo" value={formData.mmsiNo || ""} onChange={handleChange} placeholder="Enter MMSI number" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Certificate Number</label>
                        <Input type="text" name="certificateNumber" value={formData.certificateNumber || ""} onChange={handleChange} placeholder="Enter certificate number" className="w-full" />
                    </div>
                    <DateInputWithYearSelect name="dateOfIssue" label="Date of Issue" value={formData.dateOfIssue} onChange={handleChange} onYearChange={handleYearChange} />
                    <DateInputWithYearSelect name="validTill" label="Valid Till" value={formData.validTill} onChange={handleChange} onYearChange={handleYearChange} />
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Remark</label>
                        <textarea
                            name="remark"
                            value={formData.remark || ""}
                            onChange={handleChange}
                            placeholder="Enter remarks"
                            className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </div>
                </div>
            )
        }

        if (docType === "coc") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Certificate/Reg No</label>
                        <Input type="text" name="certificateNumber" value={formData.certificateNumber || ""} onChange={handleChange} placeholder="Enter certificate number" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Name *</label>
                        <Input type="text" name="name" value={formData.name || ""} onChange={handleChange} placeholder="Enter name" required className="w-full" />
                    </div>
                    <DateInputWithYearSelect name="dateOfBirth" label="Date of Birth" value={formData.dateOfBirth} onChange={handleChange} onYearChange={handleYearChange} />
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Nationality</label>
                        <Input type="text" name="nationality" value={formData.nationality || ""} onChange={handleChange} placeholder="Enter nationality" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Rank</label>
                        <Input type="text" name="rank" value={formData.rank || ""} onChange={handleChange} placeholder="Enter rank" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Course</label>
                        <Input type="text" name="course" value={formData.course || ""} onChange={handleChange} placeholder="Enter course" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Regulation</label>
                        <Input type="text" name="regulation" value={formData.regulation || ""} onChange={handleChange} placeholder="Enter regulation" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Seaman Book</label>
                        <Input type="text" name="seamanBook" value={formData.seamanBook || ""} onChange={handleChange} placeholder="Enter seaman book number" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Flag</label>
                        <Input type="text" name="flag" value={formData.flag || ""} onChange={handleChange} placeholder="Enter flag" className="w-full" />
                    </div>
                    <DateInputWithYearSelect name="issueDate" label="Issue Date" value={formData.issueDate} onChange={handleChange} onYearChange={handleYearChange} />
                    <DateInputWithYearSelect name="expiryDate" label="Expiry Date" value={formData.expiryDate} onChange={handleChange} onYearChange={handleYearChange} />
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Status</label>
                        <Select value={formData.status || "none"} onValueChange={(val) => handleSelectChange("status", val === "none" ? "" : val)}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent className="z-[200]">
                                <SelectItem value="Valid">Valid</SelectItem>
                                <SelectItem value="Expired">Expired</SelectItem>
                                <SelectItem value="Suspended">Suspended</SelectItem>
                                <SelectItem value="Revoked">Revoked</SelectItem>
                                <SelectItem value="none">None</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            )
        }

        // Standard Default fields for IBC, Seaman, Special Certification
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Name *</label>
                    <Input type="text" name="name" value={formData.name || ""} onChange={handleChange} placeholder="Enter name" required className="w-full" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Rank</label>
                    <Input type="text" name="rank" value={formData.rank || ""} onChange={handleChange} placeholder="Enter rank" className="w-full" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Course</label>
                    <Input type="text" name="course" value={formData.course || ""} onChange={handleChange} placeholder="Enter course" className="w-full" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Regulation</label>
                    <Input type="text" name="regulation" value={formData.regulation || ""} onChange={handleChange} placeholder="Enter regulation" className="w-full" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Seaman Book</label>
                    <Input type="text" name="seamanBook" value={formData.seamanBook || ""} onChange={handleChange} placeholder="Enter seaman book number" className="w-full" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Flag</label>
                    <Input type="text" name="flag" value={formData.flag || ""} onChange={handleChange} placeholder="Enter flag" className="w-full" />
                </div>
                <DateInputWithYearSelect name="expiryDate" label="Expiry Date" value={formData.expiryDate} onChange={handleChange} onYearChange={handleYearChange} />
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            {renderFields()}

            {/* File Upload Section */}
            <div className="space-y-2 border-t pt-4 dark:border-gray-800">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Replace Document File
                </label>
                <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 px-4 py-2 border rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                        <Upload className="h-4 w-4" />
                        <span>Choose new file</span>
                        <input type="file" name="file" className="sr-only" onChange={handleFileChange} />
                    </label>
                    {fileName ? (
                        <span className="text-sm text-green-600 dark:text-green-400 font-medium truncate flex items-center gap-1">
                            <File className="h-4 w-4" /> {fileName}
                        </span>
                    ) : document.fileName ? (
                        <span className="text-sm text-gray-500 truncate flex items-center gap-1">
                            <File className="h-4 w-4 text-gray-400" /> Current: {document.fileName}
                        </span>
                    ) : (
                        <span className="text-sm text-gray-400">No file attached</span>
                    )}
                </div>
                <p className="text-xs text-gray-400 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" /> Leave empty if you do not want to replace the current document file.
                </p>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-3 border-t pt-4 dark:border-gray-800">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="min-w-[100px]">
                    {isSubmitting ? (
                        <span className="flex items-center gap-1">
                            <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                        </span>
                    ) : (
                        "Save Changes"
                    )}
                </Button>
            </div>
        </form>
    )
}
