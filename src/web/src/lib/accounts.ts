import { apiFetch } from "./api";

export type AccountType = "credit_card" | "debit_card" | "loan" | "cash";
export type TransactionType = "income" | "expense" | "transfer";

export const ACCOUNT_TYPE_ORDER: AccountType[] = [
  "credit_card",
  "debit_card",
  "loan",
  "cash",
];

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  credit_card: "Tarjeta de crédito",
  debit_card: "Tarjeta de débito",
  loan: "Préstamo",
  cash: "Efectivo",
};

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  currency: string;
  active: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface AccountWithBalance extends Account {
  balance: number;
  transaction_count: number;
}

export interface Transaction {
  id: number;
  account_id: number;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface AccountInput {
  name: string;
  type: AccountType;
  currency?: string;
  notes?: string | null;
}

export interface TransactionInput {
  account_id: number;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category?: string | null;
  notes?: string | null;
}

export function fetchAccounts(): Promise<Account[]> {
  return apiFetch<Account[]>("/accounts");
}

export function createAccount(input: AccountInput): Promise<Account> {
  return apiFetch<Account>("/accounts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateAccount(
  id: number,
  input: Partial<AccountInput>,
): Promise<Account> {
  return apiFetch<Account>(`/accounts/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteAccount(id: number): Promise<void> {
  return apiFetch<void>(`/accounts/${id}`, { method: "DELETE" });
}

export function fetchAccountTransactions(
  accountId: number,
  params?: { start_date?: string; end_date?: string },
): Promise<Transaction[]> {
  const query = new URLSearchParams();
  if (params?.start_date) query.set("start_date", params.start_date);
  if (params?.end_date) query.set("end_date", params.end_date);
  const qs = query.toString();
  return apiFetch<Transaction[]>(
    `/accounts/${accountId}/transactions${qs ? `?${qs}` : ""}`,
  );
}

export function createTransaction(
  input: TransactionInput,
): Promise<Transaction> {
  return apiFetch<Transaction>("/transactions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTransaction(
  id: number,
  input: Partial<TransactionInput>,
): Promise<Transaction> {
  return apiFetch<Transaction>(`/transactions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTransaction(id: number): Promise<void> {
  return apiFetch<void>(`/transactions/${id}`, { method: "DELETE" });
}

export function formatMXN(value: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    currencyDisplay: "narrowSymbol",
  }).format(value);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
