import { useState, type FormEvent } from 'react';
import { getTodayDate } from '../lib/date';
import { centsToAmountInput, parseAmountToCents } from '../lib/money';
import {
  fieldErrorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../lib/styles';
import type {
  Category,
  CategoryType,
  TransactionPayload,
  TransactionWithCategory,
} from '../lib/types';
import { getFieldErrors } from '../lib/validation';
import { transactionSchema } from '../schemas/transaction';
import { FormError } from './FormError';

interface TransactionFormProps {
  transaction?: TransactionWithCategory | null;
  categories: Category[];
  currency: string;
  isPending: boolean;
  serverError: string | null;
  onSubmit: (payload: TransactionPayload) => void;
  onCancel?: () => void;
}

export function TransactionForm({
  transaction,
  categories,
  currency,
  isPending,
  serverError,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const initialCategoryId =
    transaction?.category && transaction.category.type === transaction.type
      ? (transaction.category_id ?? '')
      : '';

  const [amount, setAmount] = useState(
    transaction ? centsToAmountInput(transaction.amount_cents) : '',
  );
  const [type, setType] = useState<CategoryType>(
    transaction?.type ?? 'expense',
  );
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [date, setDate] = useState(transaction?.date ?? getTodayDate());
  const [note, setNote] = useState(transaction?.note ?? '');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function clearFieldError(field: string) {
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  }

  function handleTypeChange(nextType: CategoryType) {
    setType(nextType);
    clearFieldError('type');
    const selectedCategory = categories.find(
      (category) => category.id === categoryId,
    );
    if (selectedCategory && selectedCategory.type !== nextType) {
      setCategoryId('');
    }
  }

  function handleCategoryChange(nextCategoryId: string) {
    setCategoryId(nextCategoryId);
    clearFieldError('categoryId');
    const selectedCategory = categories.find(
      (category) => category.id === nextCategoryId,
    );
    if (selectedCategory) {
      setType(selectedCategory.type);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = transactionSchema.safeParse({
      amount,
      type,
      categoryId,
      date,
      note,
    });
    if (!result.success) {
      setFieldErrors(getFieldErrors(result.error));
      return;
    }

    const amountCents = parseAmountToCents(result.data.amount);
    if (amountCents === null) {
      setFieldErrors({
        amount: 'Enter an amount greater than zero with up to 2 decimals',
      });
      return;
    }

    setFieldErrors({});
    onSubmit({
      amountCents,
      type: result.data.type,
      categoryId: result.data.categoryId || null,
      date: result.data.date,
      note: result.data.note || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormError message={serverError} />

      <div>
        <label htmlFor="transaction-amount" className={labelClass}>
          Amount ({currency})
        </label>
        <input
          id="transaction-amount"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            clearFieldError('amount');
          }}
          placeholder="e.g. 1250.50"
          aria-invalid={Boolean(fieldErrors.amount)}
          aria-describedby={
            fieldErrors.amount ? 'transaction-amount-error' : undefined
          }
          className={inputClass}
        />
        <p className="mt-1 text-xs text-slate-500">
          Enter in normal currency format, e.g. 1250.50.
        </p>
        {fieldErrors.amount && (
          <p id="transaction-amount-error" className={fieldErrorClass}>
            {fieldErrors.amount}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="transaction-type" className={labelClass}>
            Type
          </label>
          <select
            id="transaction-type"
            value={type}
            onChange={(event) =>
              handleTypeChange(event.target.value as CategoryType)
            }
            className={inputClass}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          {fieldErrors.type && (
            <p className={fieldErrorClass}>{fieldErrors.type}</p>
          )}
        </div>

        <div>
          <label htmlFor="transaction-date" className={labelClass}>
            Date
          </label>
          <input
            id="transaction-date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              clearFieldError('date');
            }}
            aria-invalid={Boolean(fieldErrors.date)}
            aria-describedby={
              fieldErrors.date ? 'transaction-date-error' : undefined
            }
            className={inputClass}
          />
          {fieldErrors.date && (
            <p id="transaction-date-error" className={fieldErrorClass}>
              {fieldErrors.date}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="transaction-category" className={labelClass}>
          Category
        </label>
        <select
          id="transaction-category"
          value={categoryId}
          onChange={(event) => handleCategoryChange(event.target.value)}
          aria-invalid={Boolean(fieldErrors.categoryId)}
          aria-describedby={
            fieldErrors.categoryId ? 'transaction-category-error' : undefined
          }
          className={inputClass}
        >
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name} ({category.type})
            </option>
          ))}
        </select>
        {fieldErrors.categoryId && (
          <p id="transaction-category-error" className={fieldErrorClass}>
            {fieldErrors.categoryId}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="transaction-note" className={labelClass}>
          Note
        </label>
        <textarea
          id="transaction-note"
          rows={2}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            clearFieldError('note');
          }}
          placeholder="Optional description"
          aria-invalid={Boolean(fieldErrors.note)}
          aria-describedby={
            fieldErrors.note ? 'transaction-note-error' : undefined
          }
          className={inputClass}
        />
        {fieldErrors.note && (
          <p id="transaction-note-error" className={fieldErrorClass}>
            {fieldErrors.note}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isPending}
          className={primaryButtonClass}
        >
          {isPending
            ? 'Saving...'
            : transaction
              ? 'Save changes'
              : 'Add transaction'}
        </button>
        {transaction && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className={secondaryButtonClass}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
