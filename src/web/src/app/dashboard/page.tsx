import Link from "next/link";
import { TrendUp, ArrowRight } from "@phosphor-icons/react/dist/ssr";

const kpis = [
  { label: "Patrimonio neto", value: "$128,450 MXN", delta: "+4.2%", positive: true },
  { label: "Ingresos (mes)", value: "$32,000 MXN", delta: "+2.1%", positive: true },
  { label: "Gastos (mes)", value: "$19,840 MXN", delta: "-1.4%", positive: true },
  { label: "MSI próximos", value: "$4,120 MXN", delta: "5 pagos", positive: false },
];

export default function DashboardPage() {
  return (
    <main className="min-h-screen p-6 sm:p-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Panel general</h1>
          <p className="text-sm text-muted-foreground">
            Tu dinero, en claro — agosto 2026
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors duration-200 hover:bg-muted"
        >
          <ArrowRight size={16} className="rotate-180" aria-hidden />
          Volver
        </Link>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, delta, positive }) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-card p-4"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            <p className="font-data mt-3 text-2xl font-semibold">{value}</p>
            <p
              className={`font-data mt-1 inline-flex items-center gap-1 text-sm ${
                positive ? "text-positive" : "text-highlight"
              }`}
            >
              <TrendUp size={14} aria-hidden />
              {delta}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Pagos del mes</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tarjetas, préstamos y gastos fijos que vencen este mes, con estado
            de pago y totales.
          </p>
          <Link
            href="/pagos"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover"
          >
            Ver pagos del mes
            <ArrowRight size={16} aria-hidden />
          </Link>
        </article>

        <article className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Gráficas y detalle</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Net worth, presupuesto 50/30/20, MSI y estados de cuenta llegarán
            aquí. Conecta tu primer estado de cuenta para empezar.
          </p>
        </article>
      </section>
    </main>
  );
}
