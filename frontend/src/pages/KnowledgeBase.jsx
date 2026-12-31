import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  FileText,
  File,
  FileUp,
  Search,
  Upload,
  Trash2,
  RefreshCw,
  Loader2,
  ShieldCheck,
  Database,
  CalendarDays,
  X,
  AlertCircle,
  CheckCircle2,
  FilePlus2,
} from "lucide-react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import knowledgeService from "../services/knowledgeService";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getErrorMessage = (error, fallback) => {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") return detail;

  return fallback;
};

const KnowledgeBase = () => {
  const currentUser = useSelector((state) => state.auth.user);
  const isAdmin = currentUser?.role?.toLowerCase() === "admin";

  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");

  const fetchDocuments = useCallback(async () => {
  try {
    setLoading(true);

    const data = await knowledgeService.getDocuments();
    setDocuments(Array.isArray(data) ? data : []);
  } catch (error) {
    toast.error(getErrorMessage(error, "Failed to load documents."));
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
}, []);

useEffect(() => {
  if (!isAdmin) return;

  let cancelled = false;

  const loadDocuments = async () => {
    try {
      const data = await knowledgeService.getDocuments();

      if (!cancelled) {
        setDocuments(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      if (!cancelled) {
        toast.error(getErrorMessage(error, "Failed to load documents."));
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadDocuments();

  return () => {
    cancelled = true;
  };
}, [isAdmin]);

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return documents;

    return documents.filter((document) =>
      document.file_name?.toLowerCase().includes(query),
    );
  }, [documents, search]);

  const pdfCount = documents.filter(
    (document) => document.file_type === "pdf",
  ).length;

  const txtCount = documents.filter(
    (document) => document.file_type === "txt",
  ).length;

  const validateFile = (file) => {
    if (!file) return "Please select a file.";

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "txt"].includes(extension)) {
      return "Only PDF and TXT files are supported.";
    }

    if (file.size === 0) {
      return "The selected file is empty.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "File size must not exceed 5 MB.";
    }

    return "";
  };

  const handleFileSelection = (file) => {
    setUploadError("");

    const validationError = validateFile(file);

    if (validationError) {
      setSelectedFile(null);
      setUploadError(validationError);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    const validationError = validateFile(selectedFile);

    if (validationError) {
      setUploadError(validationError);
      return;
    }

    try {
      setUploading(true);
      setUploadError("");

      await knowledgeService.uploadDocument(selectedFile);

      toast.success("Knowledge document uploaded successfully.");

      setSelectedFile(null);
      setIsUploadModalOpen(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchDocuments();
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to upload the document. Please try again.",
      );

      setUploadError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (document) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${document.file_name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(document.id);

      await knowledgeService.deleteDocument(document.id);

      setDocuments((previous) =>
        previous.filter((item) => item.id !== document.id),
      );

      toast.success("Knowledge document deleted successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this document."));
    } finally {
      setDeletingId(null);
    }
  };

  const closeUploadModal = () => {
    if (uploading) return;

    setIsUploadModalOpen(false);
    setSelectedFile(null);
    setUploadError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#111827] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
            <ShieldCheck size={26} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-white">
            Administrator access required
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Knowledge document management is currently available to
            administrators only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <BookOpen size={16} />
            Knowledge management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Knowledge Base
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Manage the documents used by your AI assistant to retrieve relevant
            information and generate helpful responses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/10 transition hover:bg-blue-500 active:scale-[0.98] sm:w-auto"
        >
          <FilePlus2 size={17} />
          Upload document
        </button>
      </div>

      {/* Hero section */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-600/20 via-[#172554] to-[#111827] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-medium text-blue-300">
            <Database size={13} />
            AI-powered knowledge retrieval
          </div>

          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Manage your AI knowledge sources
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Upload PDF or TXT documents. The backend extracts their text,
            creates searchable chunks, and generates embeddings for AI
            retrieval.
          </p>

          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-300">
              PDF supported
            </span>
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-300">
              TXT supported
            </span>
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-300">
              Maximum 5 MB
            </span>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total documents</p>
            <Database size={19} className="text-blue-400" />
          </div>

          <p className="mt-3 text-2xl font-bold text-white">
            {loading ? "—" : documents.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Stored knowledge sources
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">PDF documents</p>
            <FileText size={19} className="text-red-400" />
          </div>

          <p className="mt-3 text-2xl font-bold text-white">
            {loading ? "—" : pdfCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">PDF knowledge sources</p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">TXT documents</p>
            <File size={19} className="text-emerald-400" />
          </div>

          <p className="mt-3 text-2xl font-bold text-white">
            {loading ? "—" : txtCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">Text knowledge sources</p>
        </div>
      </div>

      {/* Document list */}
      <section>
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">Uploaded documents</h2>

            <p className="mt-1 text-xs text-slate-500">
              View and manage your AI knowledge sources.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 sm:w-64">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search documents..."
                className="h-10 w-full rounded-xl border border-white/10 bg-[#111827] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500/50"
              />
            </div>

            <button
              type="button"
              onClick={() => fetchDocuments(true)}
              disabled={refreshing || loading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-4 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111827]">
            <Loader2 size={30} className="animate-spin text-blue-400" />

            <p className="mt-4 text-sm text-slate-400">
              Loading knowledge documents...
            </p>
          </div>
        )}

        {/* Documents */}
        {!loading && filteredDocuments.length > 0 && (
          <>
            <p className="mb-4 text-xs text-slate-500">
              Showing {filteredDocuments.length} of {documents.length} documents
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {filteredDocuments.map((document) => {
                const isPdf = document.file_type === "pdf";
                const isDeleting = deletingId === document.id;

                return (
                  <article
                    key={document.id}
                    className="group flex min-w-0 flex-col rounded-2xl border border-white/[0.07] bg-[#111827] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-[#151f30]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                          isPdf
                            ? "border-red-500/20 bg-red-500/10 text-red-400"
                            : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                        }`}
                      >
                        {isPdf ? <FileText size={22} /> : <File size={22} />}
                      </div>

                      <span
                        className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          isPdf
                            ? "bg-red-500/10 text-red-400"
                            : "bg-emerald-500/10 text-emerald-400"
                        }`}
                      >
                        {document.file_type}
                      </span>
                    </div>

                    <div className="mt-5 min-w-0 flex-1">
                      <h3
                        className="break-words text-base font-semibold leading-6 text-white"
                        title={document.file_name}
                      >
                        {document.file_name}
                      </h3>

                      <div className="mt-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <CalendarDays size={14} />
                          <span>
                            Uploaded: {formatDate(document.created_at)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <ShieldCheck size={14} />
                          <span>Administrator upload</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                      <span className="text-xs text-slate-500">
                        Knowledge source
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDelete(document)}
                        disabled={Boolean(deletingId)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/15 bg-red-500/5 px-3 py-2 text-xs font-medium text-red-400 transition hover:border-red-500/30 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}

                        {isDeleting ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* Empty or search result */}
        {!loading && filteredDocuments.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#111827] px-5 py-14 text-center">
            {documents.length === 0 ? (
              <>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                  <FolderOpenIcon />
                </div>

                <h3 className="mt-4 font-semibold text-white">
                  No knowledge documents yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Upload your first PDF or TXT document to give the AI assistant
                  knowledge it can retrieve when responding to customer
                  questions.
                </p>

                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  <Upload size={16} />
                  Upload first document
                </button>
              </>
            ) : (
              <>
                <Search className="mx-auto mb-3 text-slate-500" size={28} />

                <h3 className="font-semibold text-white">
                  No matching documents
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try a different document name.
                </p>

                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 text-sm font-medium text-blue-400 hover:text-blue-300"
                >
                  Clear search
                </button>
              </>
            )}
          </div>
        )}
      </section>

      {/* Upload modal */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeUploadModal();
            }
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-semibold text-white">
                  Upload knowledge document
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Add a new source to your AI knowledge base.
                </p>
              </div>

              <button
                type="button"
                onClick={closeUploadModal}
                disabled={uploading}
                aria-label="Close upload dialog"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-5 p-5 sm:p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Select document
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  disabled={uploading}
                  onChange={(event) =>
                    handleFileSelection(event.target.files?.[0])
                  }
                  className="hidden"
                  id="knowledge-document"
                />

                <label
                  htmlFor="knowledge-document"
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-5 py-8 text-center transition ${
                    selectedFile
                      ? "border-blue-500/40 bg-blue-500/5"
                      : "border-white/15 bg-[#0B1220] hover:border-blue-500/40 hover:bg-blue-500/5"
                  } ${uploading ? "pointer-events-none opacity-60" : ""}`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                    <FileUp size={23} />
                  </div>

                  {selectedFile ? (
                    <>
                      <p className="mt-3 max-w-full break-all text-sm font-semibold text-white">
                        {selectedFile.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatFileSize(selectedFile.size)}
                      </p>

                      <span className="mt-3 text-xs font-medium text-blue-400">
                        Choose another file
                      </span>
                    </>
                  ) : (
                    <>
                      <p className="mt-3 text-sm font-semibold text-white">
                        Click to select a document
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        PDF or TXT · Maximum file size 5 MB
                      </p>
                    </>
                  )}
                </label>
              </div>

              {uploadError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{uploadError}</p>
                </div>
              )}

              <div className="rounded-xl border border-blue-500/15 bg-blue-500/5 p-3">
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-blue-400"
                  />

                  <p className="text-xs leading-5 text-slate-400">
                    After upload, the backend extracts document text, generates
                    embeddings, and stores searchable chunks for AI-powered
                    retrieval.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeUploadModal}
                  disabled={uploading}
                  className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!selectedFile || uploading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Processing document...
                    </>
                  ) : (
                    <>
                      <Upload size={16} />
                      Upload document
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const FolderOpenIcon = () => <BookOpen size={25} />;

export default KnowledgeBase;
