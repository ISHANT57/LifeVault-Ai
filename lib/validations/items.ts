import { z } from "zod";

export const itemSchema = z.object({
  productName: z.string().trim().min(1, "Product name is required"),
  batchNumber: z.string().trim().optional(),
  mfgDate: z.string().trim().optional(),
  expiryDate: z.string().trim().min(1, "Expiry date is required"),
  quantity: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .refine((v) => v === undefined || !Number.isNaN(v), "Quantity must be a number"),
  unit: z.string().trim().optional(),
  location: z.string().trim().optional(),
  price: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .refine((v) => v === undefined || !Number.isNaN(v), "Price must be a number"),
  reorderThreshold: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .refine((v) => v === undefined || !Number.isNaN(v), "Reorder threshold must be a number"),
});
