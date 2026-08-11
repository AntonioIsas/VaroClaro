# VaroClaro
A privacy-focused, open-source personal finance dashboard for Mexico. Track net worth, manage budget plans, and parse bank statements automatically.

**VaroClaro** is an open-source personal finance engine and budgeting platform tailored for the Mexican financial context.
Built as a high-performance modular monolith, VaroClaro simplifies tracking net worth across assets and liabilities, managing card payments and Meses Sin Intereses (MSI),
and automatically ingesting monthly bank statements.

## Key Features

- 📊 **Net Worth Aggregator:** Track liquid savings (Nu, Ualá), investments (GBM, IBKR, Hapi), and fixed assets against credit debts and mortgages in MXN/USD.
- 💳 **Credit & MSI Tracker:** Manage credit card cutoffs, payment due dates, and prorated *Meses Sin Intereses* installments.
- 📑 **Automated Statement Parser:** Ingest PDF/CSV bank statements (BBVA, Banorte, Nu, HSBC, Santander) and extract categorized transactions via a background worker that deletes the file after processing.
- 🎯 **Smart Budgeting Engine:** Flexible budget planning (50/30/20 rule) mapping real-time income vs. actual expenses.
- 🚀 **Cloud-Native & Modular:** Single-container architecture built with FastAPI and React, optimized for seamless deployment to GCP Cloud Run.

## Tech Stack

- **Backend:** Python / FastAPI (Modular Monolith)
- **Frontend:** React / Next.js + Tailwind CSS + Recharts
- **Database & Storage:** PostgreSQL + GCP Cloud Storage
- **Infrastructure:** Docker / GCP Cloud Run / Terraform
