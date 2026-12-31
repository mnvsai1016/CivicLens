import type { ReportCategory } from '../types'

export interface ReportDraft {
  selectedProjectId: string
  category: ReportCategory
  title: string
  description: string
  road: string
  locationDescription: string
  lat: string
  lng: string
  reporterName: string
  reporterContact: string
  hideContactDetails: boolean
  photo: File | null
}

const storageKey = 'civiclens-report-draft'
const maxAge = 60 * 60 * 1000

export const reportDraftEvent = 'civic-save-report-draft'
export type ReportDraftEvent = CustomEvent<{ waitUntil: (task: Promise<void>) => void }>

export function pendingReportDraft(): string | null {
  try { return sessionStorage.getItem(storageKey) } catch { return null }
}

async function withDraftStore<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(storageKey, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('drafts')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction('drafts', mode)
      const request = operation(transaction.objectStore('drafts'))
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}

export async function saveReportDraft(draft: ReportDraft) {
  const id = pendingReportDraft() ?? crypto.randomUUID()
  sessionStorage.setItem(storageKey, id)
  try {
    await withDraftStore('readwrite', store => {
      const now = Date.now()
      const cursor = store.openCursor()
      cursor.onsuccess = () => {
        const entry = cursor.result
        if (!entry) return
        if (entry.value.savedAt < now - maxAge) entry.delete()
        entry.continue()
      }
      return store.put({ draft, savedAt: now }, id)
    })
  } catch (error) {
    sessionStorage.removeItem(storageKey)
    throw error
  }
}

export async function restoreReportDraft(id: string): Promise<ReportDraft | undefined> {
  const record = await withDraftStore<{ draft: ReportDraft; savedAt: number } | undefined>('readonly', store => store.get(id))
  return record && Date.now() - record.savedAt <= maxAge ? record.draft : undefined
}

export async function clearReportDraft(id: string) {
  if (pendingReportDraft() === id) sessionStorage.removeItem(storageKey)
  await withDraftStore('readwrite', store => store.delete(id))
}
