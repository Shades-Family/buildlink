# BuildLink website

Next.js App Router site for BuildLink Solutions Limited. Public copy and settings are loaded from Supabase on each request; project enquiries are validated by a server route and stored in Supabase.

## Local setup

1. Install Node.js 20.9 or newer, then run `npm install`.
2. Copy `.env.example` to `.env.local` and set the Supabase project URL and anon/publishable key. To send enquiry emails, also set the Resend values described below.
3. In the Supabase SQL editor, run all SQL files in `supabase/migrations/` in filename order.
4. Run `npm run dev` and open `http://localhost:3000`.

The enquiry route uses the public anon/publishable key and relies on row-level security: anonymous visitors can insert enquiries but cannot read them. This key is safe to expose in client-side environment configuration; never put a service-role secret in a `NEXT_PUBLIC_` variable. The public form can attract spam, so add rate limiting or a CAPTCHA before a high-traffic launch.

## Admin access

Create an email/password user under Supabase Authentication, then assign the admin role to that user from the SQL editor (replace the email):

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'admin@example.com';
```

Verify the role was set on the intended account with:

```sql
select raw_app_meta_data ->> 'role' as app_role
from auth.users
where lower(email) = lower('admin@example.com');
```

Make sure the SQL editor belongs to the same Supabase project configured by `NEXT_PUBLIC_SUPABASE_URL`. Sign out and back in after setting the role so the refreshed session includes the admin claim. Open `/admin` to manage enquiries and edit public copy, services, contact details, form labels, page metadata, and the site palette. RLS policies check the signed-in user's `app_metadata.role`; ordinary authenticated users cannot access admin data or publish content.

## Vercel deployment

Import this directory as a Next.js project in Vercel. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the project’s environment variables for Preview and Production, then redeploy. Apply all three SQL migrations to the same Supabase project before enabling the live enquiry form and admin panel.

## Automated enquiry emails

The enquiry route stores each valid submission in Supabase, then uses Resend to send an internal notification and a receipt confirmation to the customer. Configure these server-only environment variables in `.env.local` and in each Vercel environment:

- `RESEND_API_KEY`: API key from Resend.
- `RESEND_FROM_EMAIL`: sender address using a domain verified in Resend, formatted as `BuildLink Solutions <enquiries@yourdomain.com>`. In `.env.local`, quote the full value, for example `RESEND_FROM_EMAIL="BuildLink Solutions <enquiries@yourdomain.com>"`. In Vercel's environment variable editor, enter the value without the surrounding quotes.
- `ENQUIRY_NOTIFICATION_EMAIL`: company inbox that receives new enquiry notifications.

Email delivery failures are logged by the server and do not discard a submission already stored in Supabase. If the email settings are missing, enquiries continue to be stored but no email is sent.
