import { useState } from 'react';
import { CategoryForm } from '../components/CategoryForm';
import { CategoryList } from '../components/CategoryList';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { FormError } from '../components/FormError';
import { ListSkeleton } from '../components/ListSkeleton';
import { useAuth } from '../hooks/useAuth';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../hooks/useCategories';
import { getFriendlyErrorMessage } from '../lib/errors';
import { cardClass } from '../lib/styles';
import type { Category } from '../lib/types';
import type { CategoryFormValues } from '../schemas/category';

export function CategoriesPage() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const categoriesQuery = useCategories(user?.id);
  const createMutation = useCreateCategory(userId);
  const updateMutation = useUpdateCategory(userId);
  const deleteMutation = useDeleteCategory(userId);

  const [editing, setEditing] = useState<Category | null>(null);
  const [formVersion, setFormVersion] = useState(0);

  function beginEdit(category: Category) {
    createMutation.reset();
    updateMutation.reset();
    deleteMutation.reset();
    setEditing(category);
  }

  function cancelEdit() {
    updateMutation.reset();
    setEditing(null);
  }

  function handleSubmit(values: CategoryFormValues) {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, values },
        {
          onSuccess: () => {
            setEditing(null);
            setFormVersion((version) => version + 1);
          },
        },
      );
      return;
    }

    createMutation.mutate(values, {
      onSuccess: () => {
        setFormVersion((version) => version + 1);
      },
    });
  }

  function handleDelete(category: Category) {
    if (
      !window.confirm(
        `Delete "${category.name}"? Transactions using it will become uncategorised.`,
      )
    ) {
      return;
    }

    deleteMutation.mutate(category.id, {
      onSuccess: () => {
        if (editing?.id === category.id) {
          setEditing(null);
        }
      },
    });
  }

  const isPending = editing
    ? updateMutation.isPending
    : createMutation.isPending;
  const serverError = editing
    ? updateMutation.error
      ? getFriendlyErrorMessage(
          updateMutation.error,
          'Could not save the category.',
        )
      : null
    : createMutation.error
      ? getFriendlyErrorMessage(
          createMutation.error,
          'Could not add the category.',
        )
      : null;

  const categories = categoriesQuery.data ?? [];
  const deletingId = deleteMutation.isPending
    ? (deleteMutation.variables ?? null)
    : null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
        <p className="mt-1 text-sm text-slate-600">
          Organise income and expenses with names and colors.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
        <section className={cardClass}>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editing ? 'Edit category' : 'Add category'}
          </h2>
          <CategoryForm
            key={`${editing?.id ?? 'new'}-${formVersion}`}
            category={editing}
            isPending={isPending}
            serverError={serverError}
            onSubmit={handleSubmit}
            onCancel={cancelEdit}
          />
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              Your categories
            </h2>
            {categoriesQuery.isFetching && !categoriesQuery.isLoading && (
              <span className="text-xs text-slate-500">Updating...</span>
            )}
          </div>

          {deleteMutation.isError && (
            <FormError
              message={getFriendlyErrorMessage(
                deleteMutation.error,
                'Could not delete the category.',
              )}
            />
          )}

          {categoriesQuery.isLoading ? (
            <ListSkeleton rows={4} />
          ) : categoriesQuery.isError ? (
            <ErrorState
              message={getFriendlyErrorMessage(
                categoriesQuery.error,
                'Could not load categories.',
              )}
              onRetry={() => void categoriesQuery.refetch()}
            />
          ) : categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              description="Add a category such as Food or Salary so you can tag your transactions."
            />
          ) : (
            <CategoryList
              categories={categories}
              onEdit={beginEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </section>
      </div>
    </div>
  );
}
