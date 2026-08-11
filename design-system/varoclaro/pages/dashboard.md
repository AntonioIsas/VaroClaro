# Dashboard Page — VaroClaro

> **OVERRIDE FILE:** Rules here override `design-system/varoclaro/MASTER.md` when building the dashboard (and dashboard-like pages: net worth, budgets, transactions, MSI).
> Everything not listed here falls back to the Master file.

---

**Project:** VaroClaro — Dashboard
**Page:** Dashboard (Net Worth, Budgets, Transactions, MSI)
**Generated:** 2026-08-09
**Style:** Data-Dense Dashboard

---

## Overrides

### Density (dense)

| Token | Value | Usage |
|-------|-------|-------|
| `--space-2xs` | `4px` / `0.25rem` | Tight gaps, table cell padding |
| `--space-xs` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-sm` | `12px` / `0.75rem` | Compact card padding |
| `--space-md` | `16px` / `1rem` | Standard card padding |
| `--space-lg` | `24px` / `1.5rem` | Section gaps |
| `--space-xl` | `32px` / `2rem` | Page inset, large gaps |
| `--space-2xl` | `48px` / `3rem` | Rare, section margins only |

*(Overrides Master spacing scale 16-64px → 8-32px.)*

### Typography

- **Headings/Body:** IBM Plex Sans (unchanged from Master)
- **All numeric data, balances, table cells, dates:** IBM Plex Mono, `font-variant-numeric: tabular-nums`
- KPI values: 24–32px IBM Plex Mono 600; label 12px uppercase IBM Plex Sans 500, letter-spacing 0.05em

### Colors — Light Theme (Dashboard)

Dashboard pages default to a **light, data-optimized theme** with a dark-mode variant (unlike marketing which is dark-first).

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary | `#1E40AF` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary | `#3B82F6` | `--color-secondary` |
| Accent/Highlight | `#D97706` | `--color-accent` |
| Background | `#F8FAFC` | `--color-background` |
| Card | `#FFFFFF` | `--color-card` |
| Foreground | `#1E3A8A` | `--color-foreground` |
| Muted | `#E9EEF6` | `--color-muted` |
| Muted Foreground | `#64748B` | `--color-muted-foreground` |
| Border | `#DBEAFE` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| Ring | `#1E40AF` | `--color-ring` |
| Positive | `#059669` | `--color-positive` |
| Negative | `#DC2626` | `--color-negative` |

**Notes:** Blue data + amber highlights. Positive/negative stay consistent across themes (green = income/gains, red = spending/losses). Accent `#D97706` adjusted for WCAG 3:1.

### Dark Theme (Dashboard)

| Role | Hex |
|------|-----|
| Background | `#0F172A` |
| Card | `#0E1223` |
| Foreground | `#F8FAFC` |
| Muted | `#1A1E2F` |
| Muted Foreground | `#94A3B8` |
| Border | `#334155` |
| Positive | `#22C55E` |
| Negative | `#EF4444` |

### Cards

```css
.dashboard-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 16px;
  box-shadow: var(--shadow-sm);
  transition: box-shadow 200ms ease;
}
.dashboard-card:hover {
  box-shadow: var(--shadow-md);
}
```

No translateY on hover (dense grids must not jitter).

### KPI Row

- 3–4 KPI cards per row (grid, min 220px column width)
- Value = IBM Plex Mono 600; delta badge = positive green / negative red with arrow icon + text
- All KPIs show numeric value as text (never hover-only)

### Buttons

```css
.btn-primary { background: var(--color-primary); color: #fff; padding: 8px 16px; border-radius: 8px; font-weight: 600; }
.btn-accent  { background: var(--color-accent); color: #fff; padding: 8px 16px; border-radius: 8px; font-weight: 600; }
```

Compact padding (8px 16px) vs Master's 12px 24px.

---

## Charts (Recharts)

| Feature | Chart | Rules |
|---------|-------|-------|
| Net worth / cash flow | Line or Area | ≤6 series; distinguish by line style not color; ≤1000 pts SVG; fill ≤20% opacity |
| Budget vs 50/30/20 | Bullet / Progress | Always show numeric value + % as text |
| MSI installments | Waterfall | Label every bar; add directional arrows |
| Spending by category | Treemap + table | Table is primary view, treemap supplementary |

- Tooltips: dark surface, 90% opacity, IBM Plex Mono for values
- Grid lines: subtle (`#E2E8F0` light / `#1E293B` dark)
- Colors: series palette = Primary, Secondary, Accent (amber), Positive, Negative

---

## UX Rules (Dashboard-Specific)

- **Loading:** skeleton screens (`animate-pulse`) for every KPI card, chart, and table — never blank screens
- **Skeletons reserve space** — no layout shift on data arrival
- **Recharts lazy-loaded** via `next/dynamic` (large bundle, only needed on dashboard)
- **Tables:** bulk multi-select + action bar; checkbox column; sticky header; row hover highlight
- **Empty states:** calm illustration + one concrete next step (e.g., "Connect your first statement")
- **Numbers:** tabular-nums everywhere; currency formatting `es-MX` (MXN: `$1,234.56` MXN; USD where shown)
- **MSI:** show prorated monthly amount, remaining installments (e.g., "5 of 12 pagos"), and per-card cutoffs
- **Privacy:** a quiet badge on statement upload screens: "el archivo se elimina tras extraer los datos" (file deleted after extraction)

---

## Anti-Patterns (Do NOT Use)

- ❌ Slow rendering / heavy bundle on dashboard route (lazy-load charts)
- ❌ Light-mode-by-default for marketing (dashboard light theme is the exception)
- ❌ Charts relying on color alone — always pair with labels/style
- ❌ Hover-only numeric data
- ❌ Treemap as the only spending view
