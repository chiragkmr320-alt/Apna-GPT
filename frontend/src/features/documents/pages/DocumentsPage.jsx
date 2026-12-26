import { useEffect, useRef, useState } from "react";
import {
    uploadDocument,
    getMyDocuments,
    deleteDocument
} from "../services/document.service.js";

const DocumentsPage = () => {
    const fileInputRef = useRef(null);

    const [documents, setDocuments] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    // Fetch uploaded documents
    const fetchDocuments = async () => {
        try {
            setLoading(true);

            const data = await getMyDocuments();
            setDocuments(data.documents || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch documents"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    // Select PDF
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (file.type !== "application/pdf") {
            setError("Only PDF files are allowed");
            setSelectedFile(null);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("PDF size must be less than 10 MB");
            setSelectedFile(null);
            return;
        }

        setError("");
        setSelectedFile(file);
    };

    // Upload PDF
    const handleUpload = async () => {
        if (!selectedFile) return;

        try {
            setUploading(true);
            setError("");

            await uploadDocument(selectedFile);

            setSelectedFile(null);
            fileInputRef.current.value = "";

            await fetchDocuments();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "PDF upload failed"
            );
        } finally {
            setUploading(false);
        }
    };

    // Delete PDF
    const handleDelete = async (documentId) => {
        try {
            setError("");

            await deleteDocument(documentId);

            setDocuments((prev) =>
                prev.filter((doc) => doc._id !== documentId)
            );

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete document"
            );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
            <div className="mx-auto max-w-4xl">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-semibold text-gray-900">
                        My Documents
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Upload your PDFs and ask AI questions about them.
                    </p>
                </div>

                {/* Upload Section */}
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-gray-800">
                            Upload PDF
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Select a PDF file up to 10 MB.
                        </p>
                    </div>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="cursor-pointer rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-gray-500 hover:bg-gray-100"
                    >
                        <div className="mb-3 text-4xl">
                            📄
                        </div>

                        <p className="font-medium text-gray-700">
                            Click to select a PDF
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                            PDF files only · Maximum 10 MB
                        </p>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </div>

                    {selectedFile && (
                        <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 p-3">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-gray-800">
                                    {selectedFile.name}
                                </p>

                                <p className="text-xs text-gray-500">
                                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setSelectedFile(null);
                                    fileInputRef.current.value = "";
                                }}
                                className="ml-3 text-sm text-red-500 hover:text-red-700"
                            >
                                Remove
                            </button>
                        </div>
                    )}

                    {error && (
                        <p className="mt-4 text-sm text-red-500">
                            {error}
                        </p>
                    )}

                    <button
                        onClick={handleUpload}
                        disabled={!selectedFile || uploading}
                        className="mt-5 w-full rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {uploading ? "Uploading and processing..." : "Upload PDF"}
                    </button>
                </div>

                {/* Documents List */}
                <div className="mt-10">

                    <h2 className="mb-5 text-lg font-semibold text-gray-900">
                        Uploaded Documents
                    </h2>

                    {loading ? (
                        <p className="text-sm text-gray-500">
                            Loading documents...
                        </p>
                    ) : documents.length === 0 ? (
                        <div className="rounded-xl border border-gray-200 bg-white px-5 py-10 text-center">
                            <p className="font-medium text-gray-700">
                                No documents uploaded yet
                            </p>

                            <p className="mt-1 text-sm text-gray-400">
                                Upload your first PDF to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {documents.map((doc) => (
                                <div
                                    key={doc._id}
                                    className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xl">
                                            📄
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-gray-800">
                                                {doc.originalName}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {doc.totalChunks} chunks · {doc.status}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleDelete(doc._id)}
                                        className="shrink-0 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50"
                                    >
                                        Delete
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default DocumentsPage;
