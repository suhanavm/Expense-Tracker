import { z } from 'zod';
import { parseAmountToCents } from '../lib/money';

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string): boolean {
  if (!datePattern.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const transactionSchema = z.object({
  amount: z
    .string()
    .trim()
    .min(1, 'Amount is required')
    .refine(
      (value) => parseAmountToCents(value) !== null,
      'Enter an amount greater than zero with up to 2 decimals',
    ),
  type: z.enum(['expense', 'income'], {
    message: 'Choose a valid transaction type',
  }),
  categoryId: z
    .string()
    .refine(
      (value) => value === '' || uuidPattern.test(value),
      'Choose a valid category',
    ),
  date: z.string().refine(isValidDate, 'Choose a valid date'),
  note: z
    .string()
    .trim()
    .max(500, 'Note must be 500 characters or fewer'),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;
