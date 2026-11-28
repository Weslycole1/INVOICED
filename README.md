# INVOICED

A web-based invoicing and customer management application for freelancers, independent professionals and small businesses.

INVOICED brings invoice creation, customer records, payment-status tracking and business reporting into one application. It is designed to reduce the manual work involved in preparing invoices and keeping track of outstanding payments.

## Features

- **Invoice editor:** Create and customize invoices with business and customer details, line items, quantities, rates, taxes and due dates.
- **Templates and preview:** Choose an invoice layout and preview the document before exporting.
- **PDF export and printing:** Generate downloadable, multi-page A4 PDFs directly in the browser.
- **Multiple currencies:** Display invoice amounts in NGN, USD, EUR and GBP.
- **Customer management:** Maintain customer records and associate them with invoices.
- **Invoice tracking:** Organize drafts, pending, paid and overdue invoices.
- **Dashboard and analytics:** Review invoice counts, outstanding balances, revenue summaries and customer activity.
- **Authentication:** Sign up, sign in, verify email and recover accounts using Supabase Auth.
- **Invoice sharing:** Share invoices through token-based public invoice routes.
- **Guest editing:** Use the invoice editor without signing in; authenticated users can persist invoice records.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, CSS |
| Routing | React Router |
| Authentication and data | Supabase Auth, PostgreSQL, Supabase JavaScript client |
| PDF generation | html2canvas, jsPDF |
| Tooling | npm, ESLint, TypeScript compiler |
| Deployment configuration | Vercel |

## Architecture

The application separates page-level workflows, reusable interface components, authentication state, business logic and database access.

```text
src/
  components/        Reusable UI, invoice editor, preview and layout
  contexts/          Authentication state
  lib/               Invoice logic, data access, analytics and PDF export
  pages/             Dashboard, customers, invoices, analytics and auth
  types/             TypeScript invoice and database models
  App.tsx            Routing and protected application views
supabase/
  migrations/        PostgreSQL schema and access policies
```

React components handle user interaction and presentation. TypeScript utility and data-access modules handle calculations, database queries and document generation. Supabase provides authentication and persistent storage for profiles, customers, invoices and invoice line items.

## Code walkthrough

These files provide a useful starting point for exploring the implementation.

| Source | Responsibility |
| --- | --- |
| [invoiceUtils.ts](src/lib/invoiceUtils.ts) | Invoice defaults, currency symbols, subtotal and tax calculations, overdue-status resolution |
| [invoices.ts](src/lib/invoices.ts) | Maps database records into editor data; manages customer and invoice persistence |
| [InvoiceForm.tsx](src/components/app/InvoiceForm.tsx) | Invoice editing interface |
| [InvoicePreview.tsx](src/components/app/InvoicePreview.tsx) | Invoice presentation and template rendering |
| [pdf.ts](src/lib/pdf.ts) | Browser-based document capture, A4 pagination, PDF export and printing |
| [analytics.ts](src/lib/analytics.ts) | Aggregates invoice and customer data into dashboard statistics |
| [AuthContext.tsx](src/contexts/AuthContext.tsx) | Application authentication state |
| [Database migrations](supabase/migrations) | Relational data model and row-level access policies |

### Engineering focus

The project explores several practical software engineering concerns:

- Keeping invoice calculation logic separate from presentation.
- Mapping relational database records to typed form data.
- Managing asynchronous database operations and authenticated application routes.
- Converting a responsive HTML invoice into a printable document with pagination and temporary DOM cleanup.
- Using database access policies in addition to client-side authentication checks.

## Getting started

### Prerequisites

- Node.js compatible with the project's Vite version (Node.js 22.12 or newer recommended).
- npm.
- A Supabase project for authenticated features and persistent storage.

### 1. Clone and install

```bash
git clone https://github.com/Weslycole1/INVOICED.git
cd INVOICED
npm ci
```

### 2. Configure the environment

Copy `.env.example` to `.env.local` (on Windows PowerShell, use `Copy-Item .env.example .env.local`).

Set the following variables using your own Supabase project configuration:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
VITE_APP_URL=http://localhost:5173
```

The example file also lists optional integration variables. Do not put private API keys, service-role keys or other secrets into `VITE_*` variables: Vite exposes those values to the browser. Integrations requiring secrets should use a server-side endpoint.

### 3. Set up the database

Review and apply the SQL files in [supabase/migrations](supabase/migrations) in numerical order to a development Supabase project. Configure Supabase Auth and its redirect URLs for your local or deployed application.

Review row-level security and public invoice-sharing policies before using real customer information.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite.

### Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check and build the production bundle |
| `npm run preview` | Preview the production build locally |

The repository includes Vercel configuration for deployment. Configure the appropriate public environment variables and authentication redirect URLs in the hosting environment.

## Current scope and limitations

INVOICED is an invoicing application, not a complete accounting system. Payment status tracking should not be confused with verified payment settlement. Multi-currency financial reporting requires appropriate currency normalization before combining amounts into a single financial total. Review access policies, integration configuration and financial calculation behavior before production use.

## Author

Developed as a software engineering project by [Weslycole1](https://github.com/Weslycole1), with a focus on building practical applications that address everyday business needs.
