import { inputClass, labelClass, secondaryButtonClass } from '../lib/styles';
import type { Category, CategoryType } from '../lib/types';

interface TransactionFiltersProps {
  fromDate: string;
  toDate: string;
  categoryId: string;
  type: '' | CategoryType;
  search: string;
  categories: Category[];
  hasActiveFilters: boolean;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onCategoryIdChange: (value: string) => void;
  onTypeChange: (value: '' | CategoryType) => void;
  onSearchChange: (value: string) => void;
  onClear: () => void;
}

export function TransactionFilters({
  fromDate,
  toDate,
  categoryId,
  type,
  search,
  categories,
  hasActiveFilters,
  onFromDateChange,
  onToDateChange,
  onCategoryIdChange,
  onTypeChange,
  onSearchChange,
  onClear,
}: TransactionFiltersProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className={`${secondaryButtonClass} px-2 py-1 text-xs`}
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="filter-from" className={labelClass}>
            From
          </label>
          <input
            id="filter-from"
            type="date"
            value={fromDate}
            onChange={(event) => onFromDateChange(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-to" className={labelClass}>
            To
          </label>
          <input
            id="filter-to"
            type="date"
            value={toDate}
            onChange={(event) => onToDateChange(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-type" className={labelClass}>
            Type
          </label>
          <select
            id="filter-type"
            value={type}
            onChange={(event) =>
              onTypeChange(event.target.value as '' | CategoryType)
            }
            className={inputClass}
          >
            <option value="">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className={labelClass}>
            Category
          </label>
          <select
            id="filter-category"
            value={categoryId}
            onChange={(event) => onCategoryIdChange(event.target.value)}
            className={inputClass}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-search" className={labelClass}>
            Search note
          </label>
          <input
            id="filter-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search notes"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
