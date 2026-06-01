# Cold Calling Workbench

A deliberately lean Next.js app for uploading a CSV of leads, working through calls one lead at a time, tracking outcomes, and exporting updated data.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. Import the repo in Vercel.
3. Keep the default Next.js settings.
4. Deploy.

No environment variables are required for this first version.

## CSV guidance

The importer accepts flexible column names and handles missing columns gracefully. Useful fields include:

```text
company_name, contact_name, title, phone, email, website, city, state, industry, source, notes
```

It also recognizes common Apollo-style headers such as `Company Name`, `First Name`, `Last Name`, `Work Direct Phone`, `Mobile Phone`, `Corporate Phone`, `Website`, `City`, `State`, `Industry`, and `Lists`.

Extra columns are preserved as per-lead metadata and kept in the exported CSV.

## Persistence

Progress is stored in the browser with `localStorage`. This keeps the app fast and database-free for a single operator:

- imported leads persist across refreshes
- call status, notes, callback date, call count, and call history persist locally
- data stays in the browser where it was imported

For multi-device use or team access later, the simplest Vercel-friendly upgrade is Vercel Postgres or Vercel KV. The first database-backed version should keep the same `Lead` shape and replace `lib/storage.ts` with server actions/API routes that read and write leads.

## Export

Use **Export CSV** from the lead list. The export includes original CSV columns plus:

- `app_status`
- `app_notes`
- `app_last_contacted_at`
- `app_callback_at`
- `app_call_count`
- `app_call_history_summary`

## Scope

This is intentionally not a CRM. There is no authentication, email sending, SMS, AI enrichment, pipeline management, or permissions layer.
