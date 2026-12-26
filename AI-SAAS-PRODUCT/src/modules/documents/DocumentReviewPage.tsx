import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Download,
  FileText,
  RefreshCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { demoDocuments } from './demoDocuments'
import type { BusinessDocument, DocumentLineItem, ExtractedDocument } from './types'

type ReviewLocationState = { document?: BusinessDocument }

export function DocumentReviewPage() {
  const { documentId } = useParams()
  const location = useLocation()
  const state = location.state as ReviewLocationState | null
  const initialDocument = state?.document ?? demoDocuments.find((document) => document.id === documentId) ?? demoDocuments[0]
  const [document, setDocument] = useState(initialDocument)
  const [zoom, setZoom] = useState(100)
  const [actionMessage, setActionMessage] = useState('')
  const [extracted, setExtracted] = useState<ExtractedDocument | null>(document.extracted)

  function updateExtracted<K extends keyof ExtractedDocument>(key: K, value: ExtractedDocument[K]) {
    setExtracted((current) => current ? { ...current, [key]: value } : current)
  }

  function updateLineItem(index: number, key: keyof DocumentLineItem, value: string) {
    setExtracted((current) => {
      if (!current) return current
      return {
        ...current,
        lineItems: current.lineItems.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value || null } : item),
      }
    })
  }

  function saveChanges() {
    setDocument((current) => ({ ...current, extracted, updatedAt: new Date().toISOString(), history: [
      ...current.history,
      { status: current.status, detail: 'Human-reviewed field changes saved locally', createdAt: new Date().toISOString() },
    ] }))
    setActionMessage('Changes saved locally. No live database or financial transaction was changed.')
  }

  function approve() {
    if (document.isDemo) {
      setActionMessage('DEMO ONLY: Approval is not final. No live financial transaction or accounting record was created.')
      return
    }
    setActionMessage('Live approval is not available until the document migration and server approval service are configured.')
  }

  function reject() {
    setActionMessage(document.isDemo
      ? 'DEMO ONLY: Rejection was recorded in the local review state only.'
      : 'Live rejection is not available until the document migration and server service are configured.')
  }

  function reprocess() {
    setActionMessage('Reprocessing is not a real AI operation until a server-side OCR/provider adapter is configured.')
  }

  return (
    <div className="h-[calc(100vh-72px)] min-h-[620px] bg-[#f7f8fa]">
      <header className="flex h-16 items-center justify-between border-b border-slate-200/80 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/documents" aria-label="Back to documents" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ArrowLeft size={18} /></Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{document.fileName}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">{document.isDemo ? 'DEMO DOCUMENT' : 'LIVE DOCUMENT'} · {document.status.replaceAll('_', ' ')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={saveChanges} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">Save changes</button>
          <button type="button" onClick={reject} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50" aria-label="Reject document"><X size={16} /></button>
          <button type="button" onClick={approve} className="flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700"><Check size={15} />Approve</button>
        </div>
      </header>

      {actionMessage && (
        <div className="mx-4 mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 sm:mx-6">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          {actionMessage}
        </div>
      )}

      <div className="grid h-[calc(100%-64px)] grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(320px,0.78fr)_minmax(420px,1.22fr)] lg:overflow-hidden">
        <section className="border-b border-slate-200 bg-slate-100 p-4 lg:border-b-0 lg:border-r lg:p-5">
          <div className="flex h-full flex-col">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600">Original preview</p>
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
                <button type="button" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(50, value - 10))} className="rounded p-1.5 text-slate-500"><ZoomOut size={15} /></button>
                <span className="w-12 text-center text-[11px] text-slate-500">{zoom}%</span>
                <button type="button" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(180, value + 10))} className="rounded p-1.5 text-slate-500"><ZoomIn size={15} /></button>
              </div>
            </div>
            <div className="grid flex-1 place-items-center overflow-auto rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="grid aspect-[0.72] w-[min(78%,420px)] place-items-center rounded-md border border-slate-200 bg-slate-50 text-slate-300" style={{ transform: `scale(${zoom / 100})` }}>
                <div className="text-center">
                  <FileText size={38} className="mx-auto" />
                  <p className="mt-3 text-xs font-medium">Preview unavailable</p>
                  <p className="mt-1 text-[11px]">Secure preview requires storage integration</p>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>Page 1 of 1 · DEMO</span>
              <button type="button" className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-slate-500 hover:bg-white"><Download size={14} />Download</button>
            </div>
          </div>
        </section>

        <section className="overflow-y-auto bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Extracted fields</h2>
              <p className="mt-1 text-xs text-slate-400">MOCK EXTRACTION · Requires human review</p>
            </div>
            <button type="button" onClick={reprocess} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"><RefreshCw size={14} />Reprocess</button>
          </div>

          {document.riskSignals.length > 0 && (
            <div className="mt-5 space-y-2">
              {document.riskSignals.map((signal) => (
                <div key={signal.code} className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                  {signal.message}
                </div>
              ))}
            </div>
          )}

          {extracted ? (
            <div className="mt-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {([
                  ['supplierName', 'Supplier name'],
                  ['invoiceNumber', 'Invoice number'],
                  ['invoiceDate', 'Invoice date'],
                  ['dueDate', 'Due date'],
                  ['currency', 'Currency'],
                  ['totalAmount', 'Total amount'],
                  ['subtotal', 'Subtotal'],
                  ['taxAmount', 'Tax amount'],
                  ['discount', 'Discount'],
                  ['amountPaid', 'Amount paid'],
                  ['outstandingBalance', 'Outstanding balance'],
                ] as const).map(([key, label]) => (
                  <label key={key} className="block">
                    <span className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                      {label}
                      {document.confidence[key] == null && <span className="text-[10px] font-medium text-amber-600">Needs review</span>}
                    </span>
                    <input
                      type={key.toLowerCase().includes('date') ? 'date' : 'text'}
                      value={extracted[key] ?? ''}
                      onChange={(event) => updateExtracted(key, event.target.value || null)}
                      className={`h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-4 ${document.confidence[key] == null ? 'border-amber-200 bg-amber-50/40 focus:border-amber-300 focus:ring-amber-50' : 'border-slate-200 focus:border-indigo-300 focus:ring-indigo-50'}`}
                    />
                  </label>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">Line items</h3>
                <div className="mt-3 space-y-3">
                  {extracted.lineItems.map((item, index) => (
                    <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[minmax(0,1fr)_120px]">
                      <input value={item.description} onChange={(event) => updateLineItem(index, 'description', event.target.value)} aria-label={`Line item ${index + 1} description`} className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none" />
                      <input value={item.lineTotal ?? ''} onChange={(event) => updateLineItem(index, 'lineTotal', event.target.value)} aria-label={`Line item ${index + 1} total`} className="h-10 rounded-lg border border-amber-200 bg-amber-50/40 px-3 text-sm outline-none" />
                    </div>
                  ))}
                  {extracted.lineItems.length === 0 && <p className="rounded-xl border border-slate-200 px-4 py-5 text-xs text-slate-400">No line items are available for review.</p>}
                </div>
              </div>

              <label className="block">
                <span className="mb-2 block text-xs font-semibold text-slate-700">Review notes</span>
                <textarea value={extracted.notes ?? ''} onChange={(event) => updateExtracted('notes', event.target.value || null)} rows={4} className="w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50" />
              </label>
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-slate-200 p-6 text-sm text-slate-500">No extraction result is available. Reprocessing requires a configured server-side provider.</div>
          )}
        </section>
      </div>
    </div>
  )
}
