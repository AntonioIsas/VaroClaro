import Link from "next/link";
import {
  CurrencyCircleDollar,
  CreditCard,
  FilePdf,
  LockSimple,
} from "@phosphor-icons/react/dist/ssr";

const benefits = [
  {
    icon: CurrencyCircleDollar,
    title: "Patrimonio neto",
    description:
      "Activos y pasivos en MXN/USD, de Nu y Ualá a GBM e hipotecas, en una sola vista.",
  },
  {
    icon: CreditCard,
    title: "Tarjetas y MSI",
    description:
      "Cortes, fechas de pago y meses sin intereses prorrateados al mes que corresponda.",
  },
  {
    icon: FilePdf,
    title: "Estados de cuenta",
    description:
      "BBVA, Banorte, Nu, HSBC y Santander. PDF o CSV, procesados en segundo plano y eliminados tras extraer los datos.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-6 sm:px-12">
        <span className="text-lg font-bold tracking-tight">VaroClaro</span>
        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <LockSimple size={16} aria-hidden />
          <span className="font-data">Código abierto</span>
        </span>
      </nav>

      <section className="mx-auto flex max-w-4xl flex-col items-center px-6 py-24 text-center sm:py-40">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">
          Finanzas personales para México
        </p>
        <h1 className="mt-6 text-5xl font-bold leading-none tracking-tighter sm:text-7xl lg:text-8xl">
          Tu dinero,
          <br />
          <span className="text-primary">en claro.</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg text-muted-foreground sm:text-xl">
          Un tablero privado y de código abierto para tu patrimonio, tus
          presupuestos y tus meses sin intereses.
        </p>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/dashboard"
            className="rounded-lg bg-accent px-8 py-4 text-base font-semibold text-white transition-opacity duration-200 hover:opacity-90"
          >
            Comenzar
          </Link>
          <a
            href="https://github.com"
            className="rounded-lg border-2 border-primary px-8 py-4 text-base font-semibold text-primary transition-colors duration-200 hover:bg-primary/10"
          >
            Ver código
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-24 sm:grid-cols-3 sm:px-12">
        {benefits.map(({ icon: Icon, title, description }) => (
          <article
            key={title}
            className="rounded-xl border border-border bg-muted p-6"
          >
            <Icon size={28} aria-hidden />
            <h2 className="mt-4 text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </article>
        ))}
      </section>

      <footer className="flex flex-col items-center gap-2 border-t border-border px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-12">
        <span className="font-bold text-foreground">VaroClaro</span>
        <span>Privado por diseño. Abierto por convicción.</span>
      </footer>
    </main>
  );
}
