import { z } from 'zod';

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(50, 'Name must be 50 characters or fewer'),
  type: z.enum(['expense', 'income'], {
    message: 'Choose a valid category type',
  }),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Choose a valid color'),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
