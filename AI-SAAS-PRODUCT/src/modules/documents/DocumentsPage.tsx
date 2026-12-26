import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Filter,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
  XCircle,
} from 'lucide-react'
import { useMemo, useState, type DragEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSupabaseConfigStatus } from '../../services/supabase/client'
import { demoDocuments } from './demoDocuments'
import { hashFile, detectPotentialDuplicates } from './duplicate'
import { validateDocumentFile } from './document.service'
import { mockExtractionProvider, mockOcrProvider } from './providers'
import { validateExtractedDocument } from './validation'
import type { BusinessDocument, DocumentStatus } from './types'

const PAGE_SIZE = 8

export function DocumentsPage() {
  const navigate = useNavigate()
  const [documents, setDocuments] = useState<BusinessDocument[]>(demoDocuments)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [dragging, setDragging] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const supabaseStatus = getSupabaseConfigStatus()

  const filtered = useMemo(() => {
    return documents
      .filter((document) => !query || document.fileName.toLowerCase().includes(query.toLowerCase()))
      .filter((document) => statusFilter === 'all' || document.status === statusFilter)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [documents, query, statusFilter])
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  async function processFile(file: File) {
    setUploadMessage('')
    const validation = await validateDocumentFile(file)
    if (!validation.ok) {
      setUploadMessage(validation.message)
      return
    }

    const id = `mock-${Date.now()}`
    const now = new Date().toISOString()
    const initial: BusinessDocument = {
      id,
      fileName: file.name,
      fileType: validation.data.type,
      fileSize: file.size,
      category: 'other',
      status: 'uploaded',
      createdAt: now,
      updatedAt: now,
      fileHash: validation.data.hash,
      extracted: null,
      confidence: {},
      riskSignals: [],
      history: [{ status: 'uploaded', detail: 'Development mock document received', createdAt: now }],
      previewUrl: URL.createObjectURL(file),
      isDemo: true,
    }
    setDocuments((current) => [initial, ...current])
    setUploadMessage('Mock processing started. No real AI or external OCR provider was contacted.')

    const queuedAt = new Date().toISOString()
    setDocuments((current) => current.map((document) => document.id === id
      ? { ...document, status: 'queued', updatedAt: queuedAt, history: [...document.history, { status: 'queued', detail: 'Queued in local development pipeline', createdAt: queuedAt }] }
      : document))
    await new Promise((resolve) => window.setTimeout(resolve, 300))

    const ocr = await mockOcrProvider.extractText(file)
    const processingAt = new Date().toISOString()
    setDocuments((current) => current.map((document) => document.id === id
      ? { ...document, status: 'processing', updatedAt: processingAt, history: [...document.history, { status: 'processing', detail: `Mock OCR produced ${ocr.pageCount} page and placeholder text`, createdAt: processingAt }] }
      : document))

    const extraction = await mockExtractionProvider.extract(file, ocr.text)
    const validationSignals = validateExtractedDocument(extraction.extracted)
    const duplicateSignals = detectPotentialDuplicates(extraction.extracted, await hashFile(file), documents)
    const reviewAt = new Date().toISOString()
    setDocuments((current) => current.map((document) => document.id === id
      ? {
          ...document,
          status: 'needs_review',
          updatedAt: reviewAt,
          extracted: extraction.extracted,
          confidence: extraction.confidence,
          riskSignals: [...validationSignals, ...duplicateSignals],
          history: [...document.history, { status: 'needs_review', detail: 'Mock extraction awaits human review', createdAt: reviewAt }],
        }
      : document))
  }

  async function handleFiles(files: FileList | null) {
    if (!files) return
    for (const file of Array.from(files).slice(0, 10)) await processFile(file)
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    void handleFiles(event.dataTransfer.files)
  }

  function archiveDocument(document: BusinessDocument) {
    if (!document.isDemo) {
      setUploadMessage('Live archive requires the document migration and authenticated storage service.')
      return
    }
    const now = new Date().toISOString()
    setDocuments((current) => current.map((item) => item.id === document.id
      ? {
          ...item,
          status: 'archived',
          updatedAt: now,
          history: [...item.history, { status: 'archived', detail: 'Archived in local demo state', createdAt: now }],
        }
      : item))
  }

  function deleteDocument(document: BusinessDocument) {
    if (!document.isDemo) {
      setUploadMessage('Live deletion requires the document migration and authenticated storage service.')
      return
    }
    setDocuments((current) => current.filter((item) => item.id !== document.id))
  }

  function downloadDocument(document: BusinessDocument) {
    if (!document.previewUrl) {
      setUploadMessage('Secure signed download is unavailable for demo files without live storage.')
      return
    }
    const link = window.document.createElement('a')
    link.href = document.previewUrl
    link.download = document.fileName
    link.click()
  }

  const statusCount = (status: DocumentStatus) => documents.filter((document) => document.status === status).length

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-10 pt-7 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">DOCUMENT INTELLIGENCE</p>
          <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-slate-900 sm:text-[32px]">Documents</h1>
          <p className="mt-1 text-sm text-slate-500">Review, validate, and prepare financial documents.</p>
        </div>
        <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">
          <UploadCloud size={17} />
          Upload documents
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
            multiple
            className="sr-only"
            onChange={(event) => void handleFiles(event.target.files)}
          />
        </label>
      </div>

      {!supabaseStatus.configured && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
          Live storage and processing are not configured. Uploads below use a clearly identified local mock pipeline only.
        </div>
      )}
      {supabaseStatus.configured && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
          Supabase configuration is present, but OCR, extraction and live document persistence are still mock/development adapters until migrations and providers are deployed.
        </div>
      )}
      {uploadMessage && (
        <div className="mt-4 flex items-start justify-between rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-800">
          <span>{uploadMessage}</span>
          <button type="button" aria-label="Dismiss upload message" onClick={() => setUploadMessage('')} className="ml-3">
            <XCircle size={16} />
          </button>
        </div>
      )}

      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Document summary">
        {([
          { label: 'Total documents', value: documents.length, Icon: FileText, colors: 'text-indigo-600 bg-indigo-50' },
          { label: 'Pending review', value: statusCount('needs_review'), Icon: RefreshCw, colors: 'text-amber-600 bg-amber-50' },
          { label: 'Approved', value: statusCount('approved'), Icon: CheckCircle2, colors: 'text-emerald-600 bg-emerald-50' },
          { label: 'Failed', value: statusCount('failed'), Icon: XCircle, colors: 'text-rose-600 bg-rose-50' },
        ] as const).map(({ label, value, Icon, colors }) => {
          return (
            <article key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${colors}`}>
                <Icon size={18} />
              </span>
              <div>
                <p className="text-[12px] text-slate-400">{label}</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
              </div>
            </article>
          )
        })}
      </section>

      <div
        onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`mt-5 rounded-2xl border border-dashed px-5 py-7 text-center transition ${dragging ? 'border-indigo-400 bg-indigo-50/60' : 'border-slate-200 bg-white'}`}
      >
        <UploadCloud size={22} className="mx-auto text-slate-400" />
        <p className="mt-2 text-sm font-medium text-slate-700">Drop PDF, PNG, or JPEG files here</p>
        <p className="mt-1 text-xs text-slate-400">Maximum 50 MB per file · Multiple files supported</p>
      </div>

      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-[320px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1) }}
              placeholder="Search documents"
              aria-label="Search documents"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-3 text-sm outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50"
            />
          </div>
          <label className="relative flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-600">
            <Filter size={14} />
            <span className="sr-only">Filter by status</span>
            <select
              value={statusFilter}
              onChange={(event) => { setStatusFilter(event.target.value as DocumentStatus | 'all'); setPage(1) }}
              className="appearance-none bg-transparent pr-5 outline-none"
            >
              <option value="all">All statuses</option>
              <option value="uploaded">Uploaded</option>
              <option value="queued">Queued</option>
              <option value="processing">Processing</option>
              <option value="needs_review">Needs review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="failed">Failed</option>
              <option value="archived">Archived</option>
            </select>
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                <th className="px-5 py-3">Document</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((document) => (
                <tr key={document.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => navigate(`/documents/${document.id}/review`, { state: { document } })} className="flex items-center gap-3 text-left">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><FileText size={16} /></span>
                      <span className="min-w-0">
                        <span className="block max-w-[260px] truncate text-sm font-semibold text-slate-800">{document.fileName}</span>
                        <span className="mt-0.5 block text-xs text-slate-400">{document.isDemo ? 'DEMO DOCUMENT' : 'LIVE DOCUMENT'} · {(document.fileSize / 1024).toFixed(0)} KB</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-500">{document.category.replaceAll('_', ' ')}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      document.status === 'approved' ? 'bg-emerald-50 text-emerald-700'
                        : document.status === 'failed' ? 'bg-rose-50 text-rose-700'
                        : document.status === 'needs_review' ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {document.status.replaceAll('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-500">{new Date(document.updatedAt).toLocaleDateString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => downloadDocument(document)} aria-label={`Download ${document.fileName}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-700"><Download size={15} /></button>
                      <button type="button" onClick={() => archiveDocument(document)} aria-label={`Archive ${document.fileName}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-700"><Archive size={15} /></button>
                      {document.isDemo && (
                        <button type="button" onClick={() => deleteDocument(document)} aria-label={`Delete ${document.fileName}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <p className="text-xs text-slate-400">{filtered.length} documents</p>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 p-2 text-slate-500 disabled:opacity-40"><ChevronLeft size={15} /></button>
            <span className="text-xs text-slate-500">{page} / {pageCount}</span>
            <button type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-lg border border-slate-200 p-2 text-slate-500 disabled:opacity-40"><ChevronRight size={15} /></button>
          </div>
        </div>
      </section>
    </div>
  )
}
