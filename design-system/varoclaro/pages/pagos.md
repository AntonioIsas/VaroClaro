# Pagos Page — VaroClaro

> **OVERRIDE FILE:** Rules here override `design-system/varoclaro/MASTER.md` when building the monthly payments page (`/pagos`) and payment-like list pages.
> Everything not listed here falls back to the Master file and to `pages/dashboard.md` for shared dashboard conventions.

---

**Project:** VaroClaro — Pagos del mes
**Page:** Monthly payments tracker (credit cards, loans, fixed maintenance)
**Generated:** 2026-08-23
**Style:** Data-Dense Dashboard (inherits dashboard overrides)

---

## Layout

- Header: page title ("Pagos del mes") + subtitle with month in `es-MX` capitalize, primary CTA button top-right ("Nuevo pago").
- Month navigation bar: prev/next caret buttons + month pill (`font-data`); "Hoy" shortcut appears when not viewing the current month.
- Summary row: 3 KPI cards (Total del mes / Pagado / Pendiente) following dashboard KPI rules; progress bar below with % as text (never hover-only).
- Obligation list grouped by category (Tarjeta de crédito → Préstamo → Gasto fijo → Otro), sorted by due day within group.
- Row anatomy: paid toggle (24px icon button) · name + meta line (día N, corte día N, badge Vencido) · amount (`font-data`, tabular) · edit/delete icon actions.

## States

| State | Treatment |
|-------|-----------|
| Paid | CheckCircle filled `--color-positive`; name muted + line-through; row opacity 70%; amount positive |
| Overdue | WarningCircle + "Vencido" label in `--color-destructive`; never relies on color alone |
| Empty | Calm empty state: wallet icon + one concrete next step ("Registrar primer pago") |
| Loading | Skeleton cards matching final layout (`animate-pulse`), no layout shift |
| Error | Destructive-bordered banner with retry action |

## Interactions

- Toggle = one click marks item paid for the viewed month; optimistic UI then server refresh.
- Create/edit uses a native `<dialog>` modal; cut-day field appears only for `credit_card`.
- Month switching refetches from `/payments/monthly?month=YYYY-MM`.

## Tokens & Rules (inherited)

- Dark theme default; semantic tokens only (`bg-card`, `border-border`, `text-positive`, etc.).
- All amounts and dates in IBM Plex Mono tabular numerals; currency `es-MX` MXN narrow symbol.
- No translateY hover jitter; 150–200ms transitions on color/scale only.

## Anti-Patterns (Do NOT Use)

- ❌ Showing overdue state with color alone (always icon + text)
- ❌ Blank screens while loading (use skeletons)
- ❌ Amounts in proportional font
- ❌ Hidden payment status (progress % must be visible text)
