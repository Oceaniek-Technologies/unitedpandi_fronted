/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState, useRef } from "react"
import { motion } from "framer-motion"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, Download, FileText, Calendar, Ship, Anchor, Info, MapPin, User } from "lucide-react"
import { API_URL } from "../constants"
import jsPDF from "jspdf"

const DocumentDetails = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [documentDetails, setDocumentDetails] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const printRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Fetching document data from the API based on ID
    const fetchDocument = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${API_URL}/shipDocuments/${id}`)
        if (res.ok) {
          const data = await res.json()
          setDocumentDetails(data)
        } else {
          console.error("Document not found")
        }
      } catch (error) {
        console.error("Error fetching document:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDocument()
  }, [id])

  const handleDownloadOriginal = (event: { stopPropagation: () => void }) => {
    event.stopPropagation() // Stops the event from bubbling up
    if (documentDetails && documentDetails.url) {
      const fileUrl = `http://localhost:3000${documentDetails.url}`
      const link = document.createElement("a")
      link.href = fileUrl
      link.download = documentDetails.filename || "certificate.pdf"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      console.log("Download link is not available.")
    }
  }

  const handleDownloadPDF = async (event: { stopPropagation: () => void }) => {
    event.stopPropagation()

    // Create a new PDF document
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    })

    // Set white background
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    pdf.setFillColor(255, 255, 255)
    pdf.rect(0, 0, pageWidth, pageHeight, "F")

    // Load logo
    const logoImg = new Image()
    logoImg.crossOrigin = "Anonymous"
    logoImg.src = "/logo.svg"

    // Wait for logo to load and then create PDF
    await new Promise((resolve) => {
      logoImg.onload = resolve
      logoImg.onerror = () => {
        console.error("Error loading logo")
        resolve(null)
      }
      // Set a timeout in case the image never loads
      setTimeout(resolve, 2000)
    })

    try {
      // Create canvas for logo
      const canvas = document.createElement("canvas")
      canvas.width = logoImg.width || 200
      canvas.height = logoImg.height || 100
      const ctx = canvas.getContext("2d")

      if (ctx) {
        // Draw logo on canvas with white background
        ctx.fillStyle = "#FFFFFF"
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(logoImg, 0, 0, canvas.width, canvas.height)

        // Add logo to PDF
        const logoData = canvas.toDataURL("image/png")
        const logoWidth = 50 // mm
        const logoHeight = (canvas.height * logoWidth) / canvas.width
        const logoX = (pageWidth - logoWidth) / 2 // Center logo
        pdf.addImage(logoData, "PNG", logoX, 15, logoWidth, logoHeight)
      }
    } catch (error) {
      console.error("Error adding logo to PDF:", error)
      // Continue without logo if there's an error
    }

    // Set font styles
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(18)
    pdf.setTextColor(24, 56, 131) // #183883

    // Add ship name
    const shipName = documentDetails.shipName || "Ship Name"
    const shipNameWidth = (pdf.getStringUnitWidth(shipName) * 18) / pdf.internal.scaleFactor
    const shipNameX = (pageWidth - shipNameWidth) / 2
    pdf.text(shipName, shipNameX, 45)

    // Add "Valid" text
    pdf.setFontSize(12)
    pdf.setTextColor(0, 128, 0) // Green color
    pdf.text("Valid", pageWidth - 25, 45)

    // Set font for details
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(12)
    pdf.setTextColor(0, 0, 0)

    // Define starting positions
    const startY = 60
    const leftColX = 20
    const rightColX = pageWidth / 2 + 10
    const lineHeight = 10

    // Add left column details
    pdf.setFont("helvetica", "bold")
    pdf.text("IMO Number", leftColX, startY)
    pdf.setFont("helvetica", "normal")
    pdf.text(documentDetails.imoNumber || "N/A", leftColX, startY + lineHeight)

    pdf.setFont("helvetica", "bold")
    pdf.text("Ship GRT", leftColX, startY + lineHeight * 3)
    pdf.setFont("helvetica", "normal")
    pdf.text(documentDetails.shipGRT || "N/A", leftColX, startY + lineHeight * 4)

    pdf.setFont("helvetica", "bold")
    pdf.text("Certificate No.", leftColX, startY + lineHeight * 6)
    pdf.setFont("helvetica", "normal")
    pdf.text(documentDetails.certificateNumber || "N/A", leftColX, startY + lineHeight * 7)

    pdf.setFont("helvetica", "bold")
    pdf.text("P&I Type", leftColX, startY + lineHeight * 9)
    pdf.setFont("helvetica", "normal")
    pdf.text(documentDetails.piType || "N/A", leftColX, startY + lineHeight * 10)

    // Add right column details
    pdf.setFont("helvetica", "bold")
    pdf.text("Ship Owner", rightColX, startY)
    pdf.setFont("helvetica", "normal")
    pdf.text(documentDetails.shipOwner || "N/A", rightColX, startY + lineHeight)

    pdf.setFont("helvetica", "bold")
    pdf.text("Insurer Address", rightColX, startY + lineHeight * 3)
    pdf.setFont("helvetica", "normal")
    pdf.text(documentDetails.insureAddress || "N/A", rightColX, startY + lineHeight * 4)

    pdf.setFont("helvetica", "bold")
    pdf.text("Security Period", rightColX, startY + lineHeight * 6)
    pdf.setFont("helvetica", "normal")

    const securityPeriod =
      documentDetails.securityStartDate && documentDetails.securityEndDate
        ? `${new Date(documentDetails.securityStartDate).toLocaleDateString()} to ${new Date(documentDetails.securityEndDate).toLocaleDateString()}`
        : "N/A"
    pdf.text(securityPeriod, rightColX, startY + lineHeight * 7)

    pdf.setFont("helvetica", "bold")
    pdf.text("Date of P&I Entry", rightColX, startY + lineHeight * 9)
    pdf.setFont("helvetica", "normal")

    const piEntryDate = documentDetails.dateOfPIEntry
      ? new Date(documentDetails.dateOfPIEntry).toLocaleDateString()
      : "N/A"
    pdf.text(piEntryDate, rightColX, startY + lineHeight * 10)

    // Add footer
    pdf.setFontSize(10)
    pdf.setTextColor(100, 100, 100)
    pdf.text("This document has been digitally verified and is authentic", pageWidth / 2, pageHeight - 20, {
      align: "center",
    })

    // Save the PDF
    pdf.save(`${documentDetails.shipName || "Ship"}_certificate.pdf`)
  }

  const handleBack = () => {
    navigate(-1)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-[#183883] border-t-transparent"></div>
      </div>
    )
  }

  if (!documentDetails) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <FileText className="mb-4 h-20 w-20 text-gray-400" />
        <h2 className="mb-2 text-2xl font-bold">Document Not Found</h2>
        <p className="mb-6 text-gray-500">The document you're looking for doesn't exist or has been removed.</p>
        <button
          onClick={handleBack}
          className="flex items-center rounded-lg bg-[#183883] px-6 py-3 text-white transition-all hover:bg-[#c3382e]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
        </button>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50 py-20"
    >
      <div className="container mx-auto px-4">
        <button onClick={handleBack} className="mb-6 flex items-center font-medium text-[#183883] hover:text-[#c3382e]">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to search results
        </button>

        <div className="grid gap-8 md:grid-cols-3">
          {/* Left Column - Document Details */}
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="md:col-span-2"
          >
            <div id="print-section" ref={printRef} className="rounded-lg bg-white p-6 shadow-lg">
              <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#183883] md:text-3xl">{documentDetails.shipName}</h1>
                <div className="rounded-full bg-green-100 px-4 py-1 text-sm font-medium text-green-800">Valid</div>
              </div>

              <div className="mb-8 grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-start">
                    <Ship className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">IMO Number</p>
                      <p className="font-medium">{documentDetails.imoNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Info className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">Ship GRT</p>
                      <p className="font-medium">{documentDetails.shipGRT}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FileText className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">Certificate No.</p>
                      <p className="font-medium">{documentDetails.certificateNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Anchor className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">P&I Type</p>
                      <p className="font-medium">{documentDetails.piType}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start">
                    <User className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">Ship Owner</p>
                      <p className="font-medium">{documentDetails.shipOwner}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <MapPin className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">Insurer Address</p>
                      <p className="font-medium">{documentDetails.insureAddress}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Calendar className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">Security Period</p>
                      <p className="font-medium">
                        {new Date(documentDetails.securityStartDate).toLocaleDateString()} to{" "}
                        {new Date(documentDetails.securityEndDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Calendar className="mr-3 mt-1 h-5 w-5 text-[#c3382e]" />
                    <div>
                      <p className="text-sm text-gray-500">Date of P&I Entry</p>
                      <p className="font-medium">{new Date(documentDetails.dateOfPIEntry).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <button
                  onClick={handleDownloadPDF}
                  className="download-btn flex items-center rounded-lg bg-[#c3382e] px-6 py-3 text-white transition-all hover:bg-[#183883]"
                >
                  <Download className="mr-2 h-5 w-5" /> Download Certificate Details
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right Column - PDF Preview */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <div className="rounded-lg bg-white p-6 shadow-lg">
              <h2 className="mb-4 text-xl font-bold text-[#183883]">Certificate Preview</h2>

              <div className="relative mb-4 aspect-[3/4] overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <FileText className="mb-4 h-16 w-16 text-gray-400" />
                  <p className="mb-2 font-medium">Certificate Preview</p>
                  <p className="text-sm text-gray-500">Download the document to view the full certificate</p>
                </div>

                {/* Replace with a real PDF preview in production */}
                <div
                  className="absolute inset-0 bg-contain bg-center bg-no-repeat opacity-10"
                  style={{ backgroundImage: "url('/logo-cropped.svg')" }}
                ></div>
              </div>

              <div className="mb-4 rounded-lg bg-blue-50 p-4">
                <div className="flex items-center">
                  <Info className="mr-2 h-5 w-5 text-[#183883]" />
                  <p className="text-sm text-[#183883]">This document has been digitally verified and is authentic</p>
                </div>
              </div>

              <button
                onClick={handleDownloadOriginal}
                className="flex w-full items-center justify-center rounded-lg bg-[#183883] px-4 py-3 text-white transition-all hover:bg-[#c3382e]"
              >
                <Download className="mr-2 h-5 w-5" /> Download Original
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default DocumentDetails

