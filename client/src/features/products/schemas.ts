import { z } from 'zod';

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(200, 'Name must be 200 characters or fewer'),
  description: z.string().max(2000, 'Description must be 2000 characters or fewer'),
  imagePrompt: z.string().max(512, 'Image prompt must be 512 characters or fewer'),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']),
  categoryIds: z.array(z.number()),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const skuFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'SKU code is required')
    .max(120, 'SKU code must be 120 characters or fewer'),
  price: z
    .string()
    .min(1, 'Price is required')
    .refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, {
      message: 'Enter a valid price (0 or greater)',
    }),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  attributes: z.string().refine(
    (value) => {
      if (!value.trim()) return true;
      try {
        const parsed: unknown = JSON.parse(value);
        return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed);
      } catch {
        return false;
      }
    },
    { message: 'Attributes must be a valid JSON object' },
  ),
});

export type SkuFormValues = z.infer<typeof skuFormSchema>;

/** Parse the SKU form's JSON string into attributes (empty -> undefined). */
export function parseAttributes(raw: string): Record<string, unknown> | undefined {
  if (!raw.trim()) return undefined;
  return JSON.parse(raw) as Record<string, unknown>;
}
