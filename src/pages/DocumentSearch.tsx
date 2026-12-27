/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, FileText, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import qs from "qs";
import { API_URL } from "../constants";

// Define the ship document interface
interface ShipDocument {
  id: string;
  shipName: string;
  piType: string;
  imoNumber: string;
  shipGRT: string;
  certificateNumber?: string;
  certificateNo?: string;
  shipOwner: string;
  insurerAddress?: string;
  insureAddress?: string;
  securityStartDate: string;
  securityEndDate: string;
  dateOfPIEntry: string;
  documentUrl?: string;
  url?: string;
  filename?: string;
  mimeType?: string;
  filesize?: number;
  thumbnailURL?: string | null;
}

const DocumentSearch = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<ShipDocument[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSearched, setIsSearched] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const navigate = useNavigate();

  // Function to fetch documents from API
  const fetchDocuments = async (searchTerm = "") => {
    setIsLoading(true);
    setError(null);

    try {
      // Build query parameters based on search term

      // Use qs.stringify to properly format the query parameters
      const queryParams = {
        limit: 10,
        page: 1,
        where: {
          or: [
            { and: [{ shipName: { contains: searchTerm } }] },
            { and: [{ imoNumber: { contains: searchTerm } }] },
            { and: [{ certificateNumber: { contains: searchTerm } }] },
            { and: [{ piType: { contains: searchTerm } }] },
            { and: [{ shipGRT: { contains: searchTerm } }] },
            { and: [{ shipOwner: { contains: searchTerm } }] },
          ],
        },
      };

      const stringifiedParams = qs.stringify(queryParams);

      // Construct final URL
      const url = `${API_URL}/shipDocuments?${stringifiedParams}`;

      console.log("Fetching from:", url);

      const response = await fetch(url, {
        headers: {
          Accept: "*/*",
          "Accept-Language": "en",
          Connection: "keep-alive",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();

      // Handle the specific response format from your API
      if (responseData.docs) {
        // This matches your API response format
        setSearchResults(responseData.docs);
        setPagination({
          total: responseData.totalDocs,
          page: responseData.page,
          limit: responseData.limit,
          totalPages: responseData.totalPages,
        });
      } else if (responseData.data) {
        // Legacy format support
        setSearchResults(responseData.data);
        setPagination({
          total: responseData.total || 0,
          page: responseData.page || 1,
          limit: responseData.limit || 10,
          totalPages: Math.ceil(
            (responseData.total || 0) / (responseData.limit || 10),
          ),
        });
      } else if (Array.isArray(responseData)) {
        // Direct array response
        setSearchResults(responseData);
        setPagination({
          ...pagination,
          total: responseData.length,
        });
      } else {
        // Fallback for unexpected format
        setSearchResults([]);
        setError("Unexpected data format received from server");
      }

      setIsSearched(true);
    } catch (err) {
      console.error("Error fetching documents:", err);
      setError("Failed to fetch documents. Please try again later.");
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination({ ...pagination, page: 1 }); // Reset to first page on new search
    fetchDocuments(searchQuery.trim());
  };

  // Initial data load
  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleViewDetails = (docId: string) => {
    navigate(`/document/${docId}`);
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;

    setPagination({ ...pagination, page: newPage });
    fetchDocuments(searchQuery.trim());
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50 py-20"
    >
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-12 text-center"
        >
          <h1 className="mb-4 text-4xl font-bold text-[#183883]">
            Document Verification
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-gray-600">
            Search for certificates and documents by ship name, IMO number, or
            certificate number
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mx-auto mb-10 max-w-4xl"
        >
          <div className="flex overflow-hidden rounded-lg border-2 border-[#183883] bg-white shadow-lg">
            <input
              type="text"
              placeholder="Enter ship name, IMO number, or certificate number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e: React.KeyboardEvent) =>
                e.key === "Enter" && handleSearch()
              }
              className="w-full p-4 text-lg focus:outline-none"
            />
            <button
              onClick={handleSearch}
              className="bg-primary px-6 py-4 text-white transition-all hover:bg-[#183883]"
              disabled={isLoading}
            >
              <Search className="h-6 w-6" />
            </button>
          </div>
        </motion.div>

        {isLoading && (
          <div className="flex justify-center py-10">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#183883] border-t-transparent"></div>
          </div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto mb-6 max-w-4xl rounded-lg bg-red-50 p-4 text-center text-red-600"
          >
            {error}
          </motion.div>
        )}

        {isSearched && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-lg bg-white p-6 shadow-lg"
          >
            <h2 className="mb-6 text-2xl font-bold text-[#183883]">
              {searchQuery
                ? `Search Results for "${searchQuery}"`
                : "All Documents"}
            </h2>

            {searchResults.length === 0 ? (
              <div className="rounded-lg bg-gray-100 p-10 text-center">
                <FileText className="mx-auto mb-4 h-16 w-16 text-gray-400" />
                <h3 className="mb-2 text-xl font-semibold">
                  No Documents Found
                </h3>
                <p className="text-gray-500">
                  We couldn't find any documents matching your search criteria.
                  Please try a different search term.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b-2 border-gray-200 bg-gray-50 text-left">
                        <th className="p-4 font-semibold text-[#183883]">
                          Ship Name
                        </th>
                        <th className="p-4 font-semibold text-[#183883]">
                          IMO Number
                        </th>
                        <th className="p-4 font-semibold text-[#183883]">
                          Certificate No.
                        </th>
                        <th className="p-4 font-semibold text-[#183883]">
                          Ship Owner
                        </th>
                        <th className="p-4 font-semibold text-[#183883]">
                          Security Period
                        </th>
                        <th className="p-4 font-semibold text-[#183883]">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {searchResults.map((doc, index) => (
                        <motion.tr
                          key={doc.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className="border-b border-gray-200 hover:bg-gray-50"
                        >
                          <td className="p-4">{doc.shipName}</td>
                          <td className="p-4">{doc.imoNumber}</td>
                          <td className="p-4">
                            {doc.certificateNumber || doc.certificateNo}
                          </td>
                          <td className="p-4">{doc.shipOwner}</td>
                          <td className="p-4">
                            {new Date(
                              doc.securityStartDate,
                            ).toLocaleDateString()}{" "}
                            to{" "}
                            {new Date(doc.securityEndDate).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => handleViewDetails(doc.id)}
                              className="flex items-center rounded-lg bg-[#183883] px-4 py-2 text-white transition-all hover:bg-[#c3382e]"
                            >
                              View <ArrowRight className="ml-2 h-4 w-4" />
                            </button>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 bg-white disabled:opacity-50"
                    >
                      &lt;
                    </button>

                    {Array.from(
                      { length: pagination.totalPages },
                      (_, i) => i + 1,
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`flex h-8 w-8 items-center justify-center rounded-md ${
                          page === pagination.page
                            ? "bg-[#183883] text-white"
                            : "border border-gray-300 bg-white"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.totalPages}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 bg-white disabled:opacity-50"
                    >
                      &gt;
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default DocumentSearch;
