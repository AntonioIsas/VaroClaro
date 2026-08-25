import { apiFetch } from "./api";

export type ObligationCategory = "credit_card" | "loan" | "fixed" | "other";

export const CATEGORY_ORDER: ObligationCategory[] = [
  "credit_card",
  "loan",
  "fixed",
  "other",
];

export const CATEGORY_LABELS: Record<ObligationCategory, string> = {
  credit_card: "Tarjeta de crédito",
  loan: "Préstamo",
  fixed: "Gasto fijo",
  other: "Otro",
};

export interface Obligation {
  id: number;
  name: string;
  category: ObligationCategory;
  amount: number;
  due_day: number;
  cut_day: number | null;
  notes: string | null;
  active: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface MonthlyItem extends Obligation {
  period: string;
  paid: boolean;
  paid_at: string | null;
  overdue: boolean;
  due_date: string;
}

export interface MonthlySummary {
  month: string;
  total_due: number;
  total_paid: number;
  total_remaining: number;
  progress: number;
}

export interface MonthlyBoard {
  summary: MonthlySummary;
  items: MonthlyItem[];
}

export interface ObligationInput {
  name: string;
  category: ObligationCategory;
  amount: number;
  due_day: number;
  cut_day?: number | null;
  notes?: string | null;
}

export function fetchMonthlyBoard(month: string): Promise<MonthlyBoard> {
  return apiFetch<MonthlyBoard>(`/payments/monthly?month=${month}`);
}

export function togglePayment(
  obligationId: number,
  month: string,
): Promise<{ paid: boolean }> {
  return apiFetch(`/payments/${obligationId}/toggle?month=${month}`, {
    method: "POST",
  });
}

export function createObligation(
  input: ObligationInput,
): Promise<Obligation> {
  return apiFetch<Obligation>("/obligations", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateObligation(
  id: number,
  input: Partial<ObligationInput>,
): Promise<Obligation> {
  return apiFetch<Obligation>(`/obligations/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteObligation(id: number): Promise<void> {
  return apiFetch<void>(`/obligations/${id}`, { method: "DELETE" });
}

export function formatMXN(value: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    currencyDisplay: "narrowSymbol",
  }).format(value);
}

export function monthLabel(period: string): string {
  const [year, month] = period.split("-").map(Number);
  return new Intl.DateTimeFormat("es-MX", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

export function shiftMonth(period: string, delta: number): string {
  const [year, month] = period.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  const shifted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  return shifted;
}

export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}
