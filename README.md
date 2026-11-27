# Manaj Mandal Website

React and Vite frontend with a FastAPI backend, Supabase Auth, PostgreSQL, and Storage.

## Configuration

Copy `.env.example` to `.env.local` and `backend/.env.example` to `backend/.env`.
Fill in the Supabase project URL and publishable/anon key, then set:

- `VITE_ADMIN_USER_ID` in the frontend build environment.
- `ADMIN_USER_ID` in the backend environment, using the same existing administrator UUID.
- `VITE_API_URL` to the backend origin when the API is on a different host. Leave it empty when the frontend host proxies `/api` to FastAPI.
- `CORS_ORIGINS` to the exact frontend origin or comma-separated origins. Do not use `*`.
- SMTP settings in the backend environment if contact-enquiry email notifications are required.

`VITE_ADMIN_USER_ID` is public UI configuration, not a credential. Never put SMTP passwords or Supabase service-role keys in frontend variables.

## Local development

From the project root:

```powershell
npm install
npm run dev
```

In another terminal:

```powershell
Set-Location backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

## Netlify deployment

The repository root is the frontend project root. Netlify build settings are
defined in `netlify.toml`; the `public/_redirects` file supports React Router
deep links and page refreshes.

Deploy the FastAPI backend separately, then configure these Netlify environment
variables before building:

- `VITE_API_URL`: the deployed backend origin, without a trailing slash.
- `VITE_SUPABASE_URL`: the Supabase project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable/anon key.
- `VITE_ADMIN_USER_ID`: the UUID of the one existing administrator.

Configure the backend host with `SUPABASE_URL`, `SUPABASE_KEY` (publishable/anon
key), `ADMIN_USER_ID` (the same existing administrator UUID), and
`CORS_ORIGINS` (the exact deployed Netlify site origin). Add SMTP variables
only if enquiry email notifications are needed. Never put backend variables,
SMTP credentials, or service-role keys in Netlify frontend variables.

The included `render.yaml` can be used to create the FastAPI service on Render.
Its required environment variables are intentionally left for you to enter in
Render. The selected free plan may spin down while idle, causing slow first
requests; upgrade to an always-on plan if reliable production availability is
required. After the service is deployed, set its public origin as Netlify's
`VITE_API_URL`, then trigger a new Netlify build.

Before launch, verify the existing Supabase RLS and Storage policies against
`supabase/single-admin-rls.sql`. Confirm that its administrator UUID and table
and bucket names match the live project before running it; do not apply it
blindly or without reviewing existing policies. Then smoke-test public pages,
admin login, content changes, uploads, and contact submissions on the deployed
site.

## Verification

From the project root:

```powershell
npm run lint
npm run build
```

From `backend`:

```powershell
python -m unittest test_admin_auth test_contact_rate_limit
```

## Supabase authorization

Review and run `supabase/single-admin-rls.sql` once in the Supabase SQL Editor. It enables RLS and adds single-admin restrictions for profiles, content, enquiries, and Storage writes without dropping existing policies. Confirm the current Storage read policies and bucket visibility separately; the SQL file intentionally does not change file-read behavior.

The contact endpoint applies a per-process IP limit. For multi-instance deployments, also configure rate limiting at the hosting platform, reverse proxy, or WAF.
