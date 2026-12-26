import { getSupabaseClient, getSupabaseConfigStatus } from '../../services/supabase/client'
import { hashFile } from './duplicate'

export type DocumentServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string }

export type ValidatedDocumentFile = {
  name: string
  size: number
  type: 'application/pdf' | 'image/png' | 'image/jpeg'
  hash: string
}

export const DOCUMENT_MAX_BYTES = 50 * 1024 * 1024

export async function validateDocumentFile(file: File): Promise<DocumentServiceResult<ValidatedDocumentFile>> {
  if (file.size <= 0) return { ok: false, message: 'The selected file is empty.' }
  if (file.size > DOCUMENT_MAX_BYTES) return { ok: false, message: 'Files must be 50 MB or smaller.' }

  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  let type: ValidatedDocumentFile['type'] | null = null
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    type = 'application/pdf'
  } else if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  ) {
    type = 'image/png'
  } else if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    type = 'image/jpeg'
  }

  if (!type) return { ok: false, message: 'Unsupported file. Upload only PDF, PNG, or JPEG files.' }
  if (file.type && file.type !== type) return { ok: false, message: 'The file MIME type does not match its detected format.' }

  return {
    ok: true,
    data: {
      name: file.name,
      size: file.size,
      type,
      hash: await hashFile(file),
    },
  }
}

function safeFileName(fileName: string): string {
  return fileName
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 180)
}

export async function uploadDocument(
  file: File,
  organizationId: string,
): Promise<DocumentServiceResult<{ id: string; storagePath: string }>> {
  const config = getSupabaseConfigStatus()
  if (!config.configured) return { ok: false, message: 'Supabase storage is not configured.' }

  const validation = await validateDocumentFile(file)
  if (!validation.ok) return validation

  const client = getSupabaseClient()
  if (!client) return { ok: false, message: 'Supabase storage is not configured.' }

  const { data: userData, error: userError } = await client.auth.getUser()
  if (userError || !userData.user) return { ok: false, message: 'Authentication is required to upload documents.' }

  const storagePath = `${organizationId}/${validation.data.hash}-${safeFileName(file.name)}`
  const { error: uploadError } = await client.storage
    .from('business-documents')
    .upload(storagePath, file, {
      contentType: validation.data.type,
      upsert: false,
    })
  if (uploadError) return { ok: false, message: 'The secure upload could not be completed.' }

  const { data, error } = await client
    .from('documents')
    .insert({
      organization_id: organizationId,
      uploaded_by: userData.user.id,
      file_name: safeFileName(file.name),
      storage_path: storagePath,
      file_type: validation.data.type,
      original_mime_type: validation.data.type,
      file_hash: validation.data.hash,
      category: 'other',
      file_size: validation.data.size,
      processing_status: 'uploaded',
    })
    .select('id')
    .single()

  if (error || !data) {
    await client.storage.from('business-documents').remove([storagePath])
    return { ok: false, message: 'The document record could not be created.' }
  }
  return { ok: true, data: { id: data.id as string, storagePath } }
}

export async function getDocumentDownloadUrl(
  storagePath: string,
  expiresInSeconds = 300,
): Promise<DocumentServiceResult<string>> {
  const client = getSupabaseClient()
  if (!client) return { ok: false, message: 'Supabase storage is not configured.' }
  const { data, error } = await client.storage
    .from('business-documents')
    .createSignedUrl(storagePath, expiresInSeconds)
  if (error || !data?.signedUrl) return { ok: false, message: 'A signed download URL could not be created.' }
  return { ok: true, data: data.signedUrl }
}
