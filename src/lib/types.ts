export type CategoryType = 'expense' | 'income';

export interface Profile {
  id: string;
  name: string;
  currency: string;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: CategoryType;
  color: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string | null;
  amount_cents: number;
  type: CategoryType;
  note: string | null;
  receipt_path: string | null;
  date: string;
  created_at: string;
}

export interface TransactionWithCategory extends Transaction {
  category: Pick<Category, 'id' | 'name' | 'color' | 'type'> | null;
}

export interface TransactionFilters {
  fromDate: string;
  toDate: string;
  categoryId: string;
  type: '' | CategoryType;
  search: string;
}

export interface TransactionPayload {
  amountCents: number;
  type: CategoryType;
  categoryId: string | null;
  date: string;
  note: string | null;
}
