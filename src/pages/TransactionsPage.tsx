import { useMemo, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { FormError } from '../components/FormError';
import { ListSkeleton } from '../components/ListSkeleton';
import { TransactionFilters } from '../components/TransactionFilters';
import { TransactionForm } from '../components/TransactionForm';
import { TransactionList } from '../components/TransactionList';
import { useAuth } from '../hooks/useAuth';
import { useCategories } from '../hooks/useCategories';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useProfile } from '../hooks/useProfile';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useTransactions,
  useUpdateTransaction,
} from '../hooks/useTransactions';
import { getFriendlyErrorMessage } from '../lib/errors';
import { cardClass, secondaryButtonClass } from '../lib/styles';
import type {
  CategoryType,
  TransactionFilters as TransactionFiltersState,
  TransactionPayload,
  TransactionWithCategory,
} from '../lib/types';

export function TransactionsPage() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const profileQuery = useProfile(user?.id);
  const currency = profileQuery.data?.currency ?? 'INR';
  const categoriesQuery = useCategories(user?.id);
  const categories = categoriesQuery.data ?? [];

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [type, setType] = useState<'' | CategoryType>('');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const filters = useMemo<TransactionFiltersState>(
    () => ({
      fromDate,
      toDate,
      categoryId,
      type,
      search: debouncedSearch,
    }),
    [fromDate, toDate, categoryId, type, debouncedSearch],
  );

  const transactionsQuery = useTransactions(user?.id, filters);
  const createMutation = useCreateTransaction(userId);
  const updateMutation = useUpdateTransaction(userId);
  const deleteMutation = useDeleteTransaction(userId);

  const [editing, setEditing] = useState<TransactionWithCategory | null>(null);
  const [formVersion, setFormVersion] = useState(0);

  const hasActiveFilters = Boolean(
    fromDate || toDate || categoryId || type || searchInput.trim(),
  );

  function clearFilters() {
    setFromDate('');
    setToDate('');
    setCategoryId('');
    setType('');
    setSearchInput('');
  }

  function beginEdit(transaction: TransactionWithCategory) {
    createMutation.reset();
    updateMutation.reset();
    deleteMutation.reset();
    setEditing(transaction);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    updateMutation.reset();
    setEditing(null);
  }

  function handleSubmit(payload: TransactionPayload) {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, payload },
        {
          onSuccess: () => {
            setEditing(null);
            setFormVersion((version) => version + 1);
          },
        },
      );
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: () => {
        setFormVersion((version) => version + 1);
      },
    });
  }

  function handleDelete(transaction: TransactionWithCategory) {
    if (!window.confirm('Delete this transaction? This cannot be undone.')) {
      return;
    }

    deleteMutation.mutate(transaction.id, {
      onSuccess: () => {
        if (editing?.id === transaction.id) {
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
          'Could not save the transaction.',
        )
      : null
    : createMutation.error
      ? getFriendlyErrorMessage(
          createMutation.error,
          'Could not add the transaction.',
        )
      : null;

  const transactions = transactionsQuery.data ?? [];
  const deletingId = deleteMutation.isPending
    ? (deleteMutation.variables ?? null)
    : null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Transactions</h1>
        <p className="mt-1 text-sm text-slate-600">
          Record income and expenses, then filter or search them.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
        <section id="transaction-form" className={cardClass}>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editing ? 'Edit transaction' : 'Add transaction'}
          </h2>
          <TransactionForm
            key={`${editing?.id ?? 'new'}-${formVersion}`}
            transaction={editing}
            categories={categories}
            currency={currency}
            isPending={isPending}
            serverError={serverError}
            onSubmit={handleSubmit}
            onCancel={cancelEdit}
          />
        </section>

        <section className="space-y-4">
          <div className={cardClass}>
            {categoriesQuery.isError && (
              <div className="mb-3">
                <FormError
                  message={getFriendlyErrorMessage(
                    categoriesQuery.error,
                    'Could not load categories.',
                  )}
                />
              </div>
            )}
            <TransactionFilters
              fromDate={fromDate}
              toDate={toDate}
              categoryId={categoryId}
              type={type}
              search={searchInput}
              categories={categories}
              hasActiveFilters={hasActiveFilters}
              onFromDateChange={setFromDate}
              onToDateChange={setToDate}
              onCategoryIdChange={setCategoryId}
              onTypeChange={setType}
              onSearchChange={setSearchInput}
              onClear={clearFilters}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                Your transactions
              </h2>
              {transactionsQuery.isFetching &&
                !transactionsQuery.isLoading && (
                  <span className="text-xs text-slate-500">Updating...</span>
                )}
            </div>

            {deleteMutation.isError && (
              <FormError
                message={getFriendlyErrorMessage(
                  deleteMutation.error,
                  'Could not delete the transaction.',
                )}
              />
            )}

            {transactionsQuery.isLoading ? (
              <ListSkeleton rows={5} />
            ) : transactionsQuery.isError ? (
              <ErrorState
                message={getFriendlyErrorMessage(
                  transactionsQuery.error,
                  'Could not load transactions.',
                )}
                onRetry={() => void transactionsQuery.refetch()}
              />
            ) : transactions.length === 0 ? (
              hasActiveFilters ? (
                <EmptyState
                  title="No matching transactions"
                  description="Try adjusting or clearing your filters."
                  action={
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={secondaryButtonClass}
                    >
                      Clear filters
                    </button>
                  }
                />
              ) : (
                <EmptyState
                  title="No transactions yet"
                  description="Add your first income or expense using the form."
                />
              )
            ) : (
              <TransactionList
                transactions={transactions}
                currency={currency}
                onEdit={beginEdit}
                onDelete={handleDelete}
                deletingId={deletingId}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
