
import { useEffect, useRef, useState } from "react";

import {
  getMyDocuments,
  uploadDocument
} from "../../documents/services/document.service.js";

const Composer = ({
  onSend,
  onStop,
  isGenerating = false,
  selectedDocumentIds = [],
  onSelectedDocumentsChange
}) => {
  const [message, setMessage] = useState("");
  const [documents, setDocuments] = useState([]);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);
  const menuRef = useRef(null);

  // Fetch user's documents
  const fetchDocuments = async () => {
    try {
      const response = await getMyDocuments();
      setDocuments(response.documents || []);
    } catch (error) {
      console.error("Failed to fetch documents:", error);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setShowUploadMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Upload PDF and automatically select it
  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    setUploading(true);

    const newlyUploadedIds = [];

    try {
      for (const file of files) {
        if (
          file.type !== "application/pdf" &&
          !file.name.toLowerCase().endsWith(".pdf")
        ) {
          alert(`${file.name} is not a PDF file.`);
          continue;
        }

        if (file.size > 10 * 1024 * 1024) {
          alert(`${file.name} exceeds the 10MB limit.`);
          continue;
        }

        const response = await uploadDocument(file);

        const uploadedDocument = response.document;

        if (uploadedDocument?._id) {
          newlyUploadedIds.push(uploadedDocument._id);
        }
      }

      // Refresh document library
      await fetchDocuments();

      // Automatically select newly uploaded PDFs
      if (newlyUploadedIds.length > 0) {
        const updatedIds = [
          ...new Set([
            ...selectedDocumentIds,
            ...newlyUploadedIds
          ])
        ];

        onSelectedDocumentsChange?.(updatedIds);
      }

    } catch (error) {
      console.error("PDF upload failed:", error);
      console.log("Upload error:", error.response?.data);

      alert(
        error.response?.data?.message ||
        "PDF upload failed"
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // Toggle PDF selection
  const toggleDocument = (documentId) => {
    const updatedIds = selectedDocumentIds.includes(documentId)
      ? selectedDocumentIds.filter((id) => id !== documentId)
      : [...selectedDocumentIds, documentId];

    onSelectedDocumentsChange?.(updatedIds);
  };

  // Remove all selected PDFs
  const clearSelectedDocuments = () => {
    onSelectedDocumentsChange?.([]);
  };


const handleSubmit = (event) => {
  event.preventDefault();

  const content = message.trim();

  if (!content || isGenerating || uploading) return;

  // Capture selected PDF details before clearing selection
  const attachments = selectedDocuments.map((doc) => ({
    documentId: doc._id,
    originalName: doc.originalName,
    type: "application/pdf"
  }));

  onSend(content, selectedDocumentIds, attachments);

  // Clear composer after sending
  setMessage("");
  onSelectedDocumentsChange?.([]);
};


  const completedDocuments = documents.filter(
    (doc) => doc.status === "completed"
  );

  const selectedDocuments = selectedDocumentIds
    .map((id) => documents.find((doc) => doc._id === id))
    .filter(Boolean);

  return (
    <div className="border-t border-gray-200 bg-white px-4 py-4">

      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl"
      >

        {/* Selected PDF Context */}
        {selectedDocuments.length > 0 && (
          <div className="mb-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">

            <div className="mb-2 flex items-center justify-between">

              <div className="flex items-center gap-2">
                <span className="text-sm">📚</span>

                <span className="text-xs font-semibold text-gray-700">
                  PDF context enabled
                </span>
              </div>

              <button
                type="button"
                onClick={clearSelectedDocuments}
                className="text-xs text-gray-500 hover:text-red-500"
              >
                Remove all
              </button>

            </div>

            <div className="flex flex-wrap gap-2">

              {selectedDocuments.map((doc) => (
                <div
                  key={doc._id}
                  className="flex max-w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2"
                >
                  <span className="text-lg">📄</span>

                  <div className="min-w-0">
                    <p className="max-w-52 truncate text-xs font-medium text-gray-800">
                      {doc.originalName}
                    </p>

                    <p className="text-[10px] text-green-600">
                      Ready to use
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleDocument(doc._id)}
                    className="ml-1 text-lg text-gray-400 hover:text-red-500"
                    title="Remove PDF"
                  >
                    ×
                  </button>

                </div>
              ))}

            </div>

            <p className="mt-2 text-xs text-gray-500">
              Your questions will use the selected PDF content as context.
            </p>

          </div>
        )}

        {/* Composer Input */}
        <div className="flex items-end gap-3 rounded-3xl border border-gray-300 bg-white px-3 py-2 shadow-sm focus-within:border-gray-400">

          {/* Plus Button */}
          <div className="relative" ref={menuRef}>

            <button
              type="button"
              onClick={() => setShowUploadMenu((prev) => !prev)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl text-gray-600 transition hover:bg-gray-100"
              title="Add files"
            >
              +
            </button>

            {/* Upload Menu */}
            {showUploadMenu && (
              <div className="absolute bottom-14 left-0 z-50 w-72 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setShowUploadMenu(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                >
                  <span className="text-xl">📄</span>

                  <span>
                    <span className="block font-medium">
                      Upload PDF
                    </span>

                    <span className="text-xs text-gray-500">
                      Ask questions about your documents
                    </span>
                  </span>
                </button>

                <div className="my-2 border-t border-gray-100" />

                <p className="px-3 py-1 text-xs font-semibold text-gray-500">
                  YOUR DOCUMENTS
                </p>

                {completedDocuments.length === 0 ? (
                  <p className="px-3 py-3 text-xs text-gray-400">
                    No uploaded PDFs yet.
                  </p>
                ) : (
                  <div className="max-h-48 overflow-y-auto">

                    {completedDocuments.map((doc) => (
                      <label
                        key={doc._id}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 hover:bg-gray-100"
                      >
                        <input
                          type="checkbox"
                          checked={selectedDocumentIds.includes(doc._id)}
                          onChange={() => toggleDocument(doc._id)}
                          className="accent-black"
                        />

                        <span className="truncate text-sm text-gray-700">
                          {doc.originalName}
                        </span>
                      </label>
                    ))}

                  </div>
                )}

              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              hidden
              onChange={handleFileUpload}
            />

          </div>

          {/* Message Input */}
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                handleSubmit(event);
              }
            }}
            placeholder={
              selectedDocuments.length > 0
                ? "Ask anything about your PDF..."
                : "Ask anything..."
            }
            rows={1}
            className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
          />

          {/* Send / Stop */}
          {isGenerating ? (
            <button
              type="button"
              onClick={onStop}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-white hover:bg-gray-800"
              title="Stop generating"
            >
              ■
            </button>
          ) : (
            <button
              type="submit"
              disabled={!message.trim() || uploading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
              title="Send message"
            >
              ↑
            </button>
          )}

        </div>

        {/* Upload Status */}
        {uploading && (
          <p className="mt-2 text-center text-xs text-gray-500">
            Uploading and processing PDF...
          </p>
        )}

        <p className="mt-2 text-center text-xs text-gray-400">
          AI can make mistakes. Check important information.
        </p>

      </form>
    </div>
  );
};

export default Composer;
