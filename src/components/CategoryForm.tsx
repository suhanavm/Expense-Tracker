import { useState, type FormEvent } from 'react';
import { getFieldErrors } from '../lib/validation';
import type { Category } from '../lib/types';
import {
  fieldErrorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../lib/styles';
import { categorySchema, type CategoryFormValues } from '../schemas/category';
import { FormError } from './FormError';

interface CategoryFormProps {
  category?: Category | null;
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: CategoryFormValues) => void;
  onCancel?: () => void;
}

export function CategoryForm({
  category,
  isPending,
  serverError,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState<Category['type']>(category?.type ?? 'expense');
  const [color, setColor] = useState(category?.color ?? '#3b82f6');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function clearFieldError(field: string) {
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = categorySchema.safeParse({ name, type, color });
    if (!result.success) {
      setFieldErrors(getFieldErrors(result.error));
      return;
    }

    setFieldErrors({});
    onSubmit(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormError message={serverError} />

      <div>
        <label htmlFor="category-name" className={labelClass}>
          Name
        </label>
        <input
          id="category-name"
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearFieldError('name');
          }}
          placeholder="e.g. Food, Rent, Salary"
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={
            fieldErrors.name ? 'category-name-error' : undefined
          }
          className={inputClass}
        />
        {fieldErrors.name && (
          <p id="category-name-error" className={fieldErrorClass}>
            {fieldErrors.name}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category-type" className={labelClass}>
            Type
          </label>
          <select
            id="category-type"
            value={type}
            onChange={(event) => {
              setType(event.target.value as Category['type']);
              clearFieldError('type');
            }}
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
          <label htmlFor="category-color" className={labelClass}>
            Color
          </label>
          <div className="flex items-center gap-2">
            <input
              id="category-color"
              type="color"
              value={color}
              onChange={(event) => {
                setColor(event.target.value);
                clearFieldError('color');
              }}
              className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
            />
            <span className="text-sm text-slate-600">{color}</span>
          </div>
          {fieldErrors.color && (
            <p className={fieldErrorClass}>{fieldErrors.color}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isPending}
          className={primaryButtonClass}
        >
          {isPending
            ? 'Saving...'
            : category
              ? 'Save changes'
              : 'Add category'}
        </button>
        {category && onCancel && (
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
