import { z } from 'zod';

/**
 * Single source of truth for product form validation. Used by both the
 * Create and Edit forms (react-hook-form's zodResolver) so the two stay
 * in sync and rules are never duplicated between components.
 */
export const productFormSchema = z.object({
  title: z
    .string({ required_error: 'Title is required.' })
    .trim()
    .min(1, 'Title is required.')
    .max(120, 'Title must be 120 characters or fewer.'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be 2000 characters or fewer.')
    .optional()
    .default(''),
  category: z
    .string({ required_error: 'Category is required.' })
    .trim()
    .min(1, 'Category is required.'),
  price: z.coerce
    .number({ invalid_type_error: 'Price must be a number.' })
    .positive('Price must be a positive number.')
    .max(1_000_000, 'Price seems unrealistically high.'),
  rating: z.coerce
    .number({ invalid_type_error: 'Rating must be a number.' })
    .min(0, 'Rating must be between 0 and 5.')
    .max(5, 'Rating must be between 0 and 5.'),
  stock: z.coerce
    .number({ invalid_type_error: 'Stock must be a number.' })
    .int('Stock must be a whole number.')
    .min(0, 'Stock cannot be negative.')
    .default(0),
  brand: z.string().trim().max(80, 'Brand must be 80 characters or fewer.').optional(),
  thumbnail: z
    .string()
    .trim()
    .url('Enter a valid image URL.')
    .optional()
    .or(z.literal('')),
});

export type ProductFormSchema = z.infer<typeof productFormSchema>;
