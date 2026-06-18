export type TransactionType = "INCOME" | "EXPENSE";
export type BudgetPeriod = "MONTHLY" | "WEEKLY" | "YEARLY";

export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface Budget {
  id: string;
  name: string;
  amount: number;
  period: BudgetPeriod;
  categoryId?: string | null;
  category?: Category | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: TransactionType;
  categoryId?: string | null;
  category?: Category | null;
  budgetId?: string | null;
  budget?: Budget | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export type ActiveView = "dashboard" | "budgets" | "transactions";
