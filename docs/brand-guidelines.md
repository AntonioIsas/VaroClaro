# VaroClaro Brand Guidelines v1.0

## Quick Reference

| Property | Value |
|----------|-------|
| Product | VaroClaro |
| Category | Privacy-focused, open-source personal finance dashboard for Mexico |
| Primary Color | <span style="color: #1E40AF;">#1E40AF</span> |
| Secondary Color | <span style="color: #3B82F6;">#3B82F6</span> |
| Accent Color | <span style="color: #059669;">#059669</span> |
| Primary Font | IBM Plex Sans |
| Data Font | IBM Plex Mono |
| Voice | Trustworthy, Transparent, Calm, Empowering |

---

## 1. Brand Foundation

### The Name

**Varo** (Mexican slang for *money*) + **Claro** (*clear*). VaroClaro = money made clear.

### Mission

We give people in Mexico a clear, private view of their money by automatically connecting their accounts, statements, and budgets — so they always know where they stand.

### Vision

A world where personal finance is transparent, understandable, and fully owned by the person living it.

### Value Proposition

For Mexicans who want to understand and control their money without trusting it to closed platforms, VaroClaro is an open-source personal finance engine that tracks net worth, credit card installments (MSI), and budgets from a single private dashboard. Unlike bank apps and closed fintech tools, our code and rules are open, and we keep only the data you need — never your raw statements.

### Positioning Statement

VaroClaro is the open-source financial clarity platform for Mexico that turns scattered accounts, statements, and MSI installments into a single, private view of net worth — because clarity is the foundation of trust.

### Proof Points

- Worker-based statement parsing for BBVA, Banorte, Nu, HSBC, Santander (PDF/CSV); the file is deleted as soon as the data is extracted
- MSI-aware installment tracking prorated to the month
- 50/30/20 budgeting engine mapped to real transactions
- Single-container deploy to GCP Cloud Run
- Fully open source (AGPL-3.0)

---

## 2. Brand Voice

### We Are

- **Trustworthy:** We never obscure, never surprise, never hide a fee. Numbers are always shown with their source.
- **Transparent:** Open code, open rules, open data formats. If it computes your money, you can read how.
- **Calm:** No gamification, no urgent red badges, no "financial FOMO." We communicate in measured, factual tones.
- **Empowering:** We give people the knowledge and tools to make their own decisions — never push them.

### We Sound Like

- "Your net worth across 12 accounts: $128,450 MXN. Up 4.2% this month."
- "This MSI payment of $1,250 MXN runs until November 2026."
- "Your spending this month is 62% of your income — within the 50/30/20 target."

### We Don't Sound Like

- "🚀 Grow your wealth FAST!" (playful, hype-driven)
- "Exclusive premium gold members unlock!" (scarcity, dark patterns)
- "Don't worry about the details." (obscuring)

### Tone by Context

| Context | Tone | Example |
|---------|------|---------|
| Marketing | Confident, clear, benefit-led | "See your whole financial life in one private dashboard." |
| Empty states | Helpful, concrete next step | "Connect your first bank statement to start tracking." |
| Errors | Calm, actionable, no blame | "We couldn't parse this statement. Try the CSV export from your bank." |
| Success | Quiet, specific | "Budget updated: $2,000 MXN moved from Dining to Savings." |
| Privacy | Direct, reassuring | "Your statement is uploaded, parsed, and the file is deleted as soon as the data is extracted. We only keep the transactions." |

### Prohibited Terms

- "Millonario" / get-rich promises (misleading financial claims)
- "Guaranteed returns" (illegal in financial marketing)
- "100% segura" without qualification (no absolute safety claims)
- Emoji as icons in UI (decorative emoji in marketing copy is acceptable in moderation, never structural)

---

## 3. Color Palette

### Primary Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Trust Blue | <span style="color: #1E40AF;">#1E40AF</span> | rgb(30,64,175) | Primary brand color, primary buttons, links, active states |
| Trust Blue Dark | <span style="color: #1E3A8A;">#1E3A8A</span> | rgb(30,58,138) | Hover/pressed states, dark-mode primary |
| Trust Blue Light | <span style="color: #3B82F6;">#3B82F6</span> | rgb(59,130,246) | Highlights, focus rings, light-mode emphasis |

### Secondary Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Sky Blue | <span style="color: #3B82F6;">#3B82F6</span> | rgb(59,130,246) | Secondary actions, chart series, information |
| Sky Blue Light | <span style="color: #60A5FA;">#60A5FA</span> | rgb(96,165,250) | Secondary hover, light-mode secondary |
| Sky Blue Dark | <span style="color: #2563EB;">#2563EB</span> | rgb(37,99,235) | Secondary pressed, dark-mode secondary |

### Accent Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Profit Green | <span style="color: #059669;">#059669</span> | rgb(5,150,105) | Positive indicators, income, gains, primary CTA in dark mode |
| Profit Green Dark | <span style="color: #047857;">#047857</span> | rgb(4,120,87) | Accent hover/pressed |
| Profit Green Light | <span style="color: #10B981;">#10B981</span> | rgb(16,185,129) | Light-mode accent, success backgrounds |

### Supporting Palette

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Highlight Amber | <span style="color: #D97706;">#D97706</span> | rgb(217,119,6) | Chart highlights, warnings, MSI callouts |
| Destructive Red | <span style="color: #DC2626;">#DC2626</span> | rgb(220,38,38) | Errors, destructive actions, negative deltas |
| Negative Red | <span style="color: #EF4444;">#EF4444</span> | rgb(239,68,68) | Spending, losses, expense indicators |
| Neutral 50 | <span style="color: #F8FAFC;">#F8FAFC</span> | rgb(248,250,252) | Light background |
| Neutral 100 | <span style="color: #F1F5F9;">#F1F5F9</span> | rgb(241,245,249) | Light surface alt |
| Neutral 500 | <span style="color: #64748B;">#64748B</span> | rgb(100,116,139) | Muted text |
| Neutral 700 | <span style="color: #334155;">#334155</span> | rgb(51,65,85) | Secondary text |
| Neutral 900 | <span style="color: #0F172A;">#0F172A</span> | rgb(15,23,42) | Dark background / primary text |
| Neutral 950 | <span style="color: #020617;">#020617</span> | rgb(2,6,23) | Darkest surface |

### Theming Rules

- **Dark mode is the default** for the app experience (financial dashboards read best on dark, high-contrast surfaces).
- **Light mode** is fully supported for the marketing site and optional for the app.
- Semantic tokens map per theme — never hardcode hex values in components.
- Positive = Profit Green, Negative = Destructive/Negative Red, never the reverse.
- Do not place green and red adjacent without an additional distinguishing cue (label, icon).

### Accessibility

- Text/background contrast: 4.5:1 minimum (WCAG 2.1 AA)
- Large text and UI components: 3:1 minimum
- CTA contrast: 7:1 in light mode, 4.5:1 in dark mode
- Color is never the only indicator — pair with labels, icons, and typography

---

## 4. Typography

### Font Stack

```css
--font-heading: 'IBM Plex Sans', 'Segoe UI', sans-serif;
--font-body: 'IBM Plex Sans', 'Segoe UI', sans-serif;
--font-data: 'IBM Plex Mono', ui-monospace, monospace;
```

- **IBM Plex Sans** (weights 300, 400, 500, 600, 700) — headings and body. Financial, trustworthy, professional.
- **IBM Plex Mono** (weights 400, 500, 600) — all numeric data: balances, currency values, account numbers, dates, table cells containing figures.
- Import: `https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap`
- Use `font-variant-numeric: tabular-nums` on all numeric data for stable column alignment.

### Type Scale

| Element | Font | Weight | Size (Desktop/Mobile) | Line Height |
|---------|------|--------|----------------------|-------------|
| H1 | IBM Plex Sans | 700 | 48px / 32px | 1.15 |
| H2 | IBM Plex Sans | 600 | 36px / 28px | 1.2 |
| H3 | IBM Plex Sans | 600 | 28px / 22px | 1.25 |
| H4 | IBM Plex Sans | 600 | 22px / 18px | 1.3 |
| Body | IBM Plex Sans | 400 | 16px / 16px | 1.5 |
| Small | IBM Plex Sans | 400 | 14px / 14px | 1.5 |
| Caption | IBM Plex Sans | 400 | 12px / 12px | 1.4 |
| Numeric | IBM Plex Mono | 500 | 20px / 16px | 1.3 |

---

## 5. Logo Usage

### Mark Concept

A square-rounded mark of two stacked bars (one up, one down) forming a subtle "V" — representing clarity across accounts — paired with the **VaroClaro** wordmark in IBM Plex Sans 700.

### Variants

- **Primary:** Horizontal wordmark + mark (light background)
- **Reverse:** White version for dark surfaces
- **Icon:** Mark only, for favicons and app icons
- **Monochrome:** Single-color for limited palettes

### Clear Space

Minimum clear space = height of the mark on all sides.

### Minimum Size

- Digital: 120px width minimum (horizontal), 32px (icon)
- Print: 30mm width minimum

### Don'ts

- Don't stretch, skew, or rotate
- Don't change brand colors outside the approved palette
- Don't add shadows, gradients, or effects
- Don't place on busy or low-contrast backgrounds
- Don't replace with an emoji or a bank logo

---

## 6. Imagery & Icons

### Icon System

- **Library:** Phosphor (`@phosphor-icons/react`) — consistent outline style, `weight="regular"`.
- **Size tokens:** icon-sm 16px, icon-md 20px, icon-lg 24px, icon-xl 32px.
- **Stroke:** consistent 1.5px effective weight across a given hierarchy level.
- **Touch targets:** ≥44×44px interactive area (use hitSlop if icon is smaller).
- **Fallback library:** Heroicons (`@heroicons/react`) only when Phosphor has no fitting glyph — keep the same visual style.

### Recommended Icons

| Context | Icon |
|---------|------|
| Dashboard / home | `House` |
| Net worth / money | `CurrencyCircleDollar` |
| Credit cards / MSI | `CreditCard` |
| Budgets | `ChartPieSlice` / `Target` |
| Statements | `FilePdf` / `FileCsv` |
| Transactions | `ArrowRightLeft` / `Receipt` |
| Trends | `TrendUp` / `TrendDown` |
| Settings | `GearSix` |
| Privacy | `LockSimple` / `ShieldCheck` |
| Mobile nav toggle | `List` |

### Data Visualization

- **Library:** Recharts (already in stack)
- **Line/Area:** time-series net worth and cash-flow trends — max 6 series, differentiate by line style, not color alone; ≤1000 points SVG, beyond that downsample.
- **Bullet/Progress:** budget KPIs vs 50/30/20 targets — always show numeric value as text.
- **Waterfall:** MSI installment / expense deltas — label every bar, add directional arrows.
- **Treemap:** budget breakdown — always pair with a table view.
- Series fill opacity ≤20%; grid lines subtle; tooltips dark-surface with 90% opacity.

### Photography

- Real, unposed, documentary-style; warm ambient light; natural skin tones.
- Money is always shown as data or in-context (receipts, statements) — never piles of cash.
- No stock clichés (handshakes, piggy banks, rocket charts).

### Illustration

- Line + flat-fill vector style in brand palette.
- Used only for empty states and onboarding — minimal, calming, 1–2 colors.

---

## 7. Design System Reference

VaroClaro's implementation tokens live in:

- `design-system/varoclaro/MASTER.md` — global design rules (style, colors, typography, spacing, shadows, components)
- `design-system/varoclaro/pages/dashboard.md` — dashboard-specific overrides (dense spacing, chart rules)
- `assets/design-tokens.json` / `assets/design-tokens.css` — machine-readable tokens

### Design Dials (Project Defaults)

| Dial | Value | Rationale |
|------|-------|-----------|
| Variance | 6/10 | Balanced modern, trust-blue primary |
| Motion | 5/10 | Standard; subtle stagger, no heavy choreography |
| Density | 8/10 | Data-dense dashboard: 8–32px spacing scale |

### Style

- **Master / Marketing:** Exaggerated Minimalism — dark, high-contrast, oversized typography, generous whitespace, single CTA focus.
- **Dashboard:** Data-Dense Dashboard — KPI cards, charts, tables, compact grids, maximum data visibility.
- **Anti-patterns:** playful design, unclear fees, AI purple/pink gradients, light-mode-by-default, slow rendering.

### Charts per Feature

| Feature | Chart |
|---------|-------|
| Net worth over time | Line/Area (SVG) |
| Budget vs 50/30/20 | Bullet / Progress |
| MSI installments remaining | Waterfall |
| Spending by category | Treemap + table |

---

## 8. Consistency Checklist

- [ ] Colors drawn only from the approved palette
- [ ] Semantic tokens used (no per-screen hardcoded hex)
- [ ] IBM Plex Sans for text, IBM Plex Mono for numbers
- [ ] Positive always green, negative always red, never reversed
- [ ] Phosphor icons, consistent weight and size tokens
- [ ] Numeric values use tabular-nums
- [ ] Touch targets ≥44px, visible focus states
- [ ] Contrast ≥4.5:1 text / ≥3:1 large UI in both themes
- [ ] No emoji as structural icons
- [ ] Dark mode default, light mode verified independently
