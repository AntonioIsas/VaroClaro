import { CheckCircle } from "@phosphor-icons/react/dist/ssr";

import { formatMXN, type MonthlySummary } from "@/lib/payments";

export function MonthSummary({ summary }: { summary: MonthlySummary }) {
  const stats = [
    {
      label: "Total del mes",
      value: formatMXN(summary.total_due),
      className: "text-foreground",
    },
    {
      label: "Pagado",
      value: formatMXN(summary.total_paid),
      className: "text-positive",
    },
    {
      label: "Pendiente",
      value: formatMXN(summary.total_remaining),
      className:
        summary.total_remaining > 0 ? "text-highlight" : "text-positive",
    },
  ];

  return (
    <section aria-label="Resumen del mes" className="mt-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, className }) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-card p-4"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            <p className={`font-data mt-3 text-2xl font-semibold ${className}`}>
              {value}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(summary.progress * 100)}
          aria-label="Progreso de pagos del mes"
        >
          <div
            className="h-full rounded-full bg-positive transition-[width] duration-200"
            style={{ width: `${summary.progress * 100}%` }}
          />
        </div>
        <p className="font-data flex items-center gap-1 text-sm text-muted-foreground">
          <CheckCircle size={14} className="text-positive" aria-hidden />
          {Math.round(summary.progress * 100)}%
        </p>
      </div>
    </section>
  );
}
