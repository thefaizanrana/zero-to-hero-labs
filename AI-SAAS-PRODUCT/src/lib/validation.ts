import { z } from 'zod'

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  avatarUrl: z.string().url().nullable().optional(),
})

export const organizationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  businessType: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  currency: z.string().trim().length(3).regex(/^[A-Z]{3}$/),
  timezone: z.string().trim().min(2).max(100),
})

export const documentMetadataSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  fileType: z.string().trim().min(1).max(100),
  fileSize: z.number().int().positive().max(52_428_800),
  storagePath: z.string().trim().min(1).max(1000),
})

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  categoryType: z.enum(['income', 'expense']),
})

export const transactionSchema = z.object({
  transactionType: z.enum(['income', 'expense', 'transfer']),
  description: z.string().trim().min(1).max(500),
  amount: z.string().regex(/^(?:\d+)(?:\.\d{1,4})?$/).transform((value) => value),
  currency: z.string().trim().length(3).regex(/^[A-Z]{3}$/),
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  vendorName: z.string().trim().max(200).optional(),
  categoryId: z.string().uuid().optional(),
  documentId: z.string().uuid().optional(),
})
