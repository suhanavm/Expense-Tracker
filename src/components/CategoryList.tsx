import type { Category } from '../lib/types';
import { dangerButtonClass, secondaryButtonClass } from '../lib/styles';

interface CategoryListProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  deletingId: string | null;
}

export function CategoryList({
  categories,
  onEdit,
  onDelete,
  deletingId,
}: CategoryListProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {categories.map((category) => (
        <li
          key={category.id}
          className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex min-w-0 items-start gap-3">
            <span
              className="mt-1 h-4 w-4 shrink-0 rounded-full border border-slate-200"
              style={{ backgroundColor: category.color }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900">
                {category.name}
              </p>
              <p className="text-xs tracking-wide text-slate-500 uppercase">
                {category.type}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => onEdit(category)}
              className={`${secondaryButtonClass} px-2 py-1 text-xs`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(category)}
              disabled={deletingId === category.id}
              className={`${dangerButtonClass} px-2 py-1 text-xs`}
            >
              {deletingId === category.id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
