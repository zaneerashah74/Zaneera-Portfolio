ZANEERA SHAH — FULL-STACK-READY PORTFOLIO
========================================

FILES
- index.html / style.css / script.js: public responsive portfolio and contact form.
- admin.html / admin.css / admin.js: private sign-in and message dashboard.
- config.js: paste your Supabase project URL and anon/publishable key here.
- supabase-setup.sql: database tables and Row Level Security policies.
- assets/: original black-and-white portrait and PAF-IAST logo.

IMPORTANT: THE BACKEND IS NOT LIVE UNTIL YOU CONNECT SUPABASE
This project includes the integration code and database SQL, but it cannot receive or store messages until you create/configure a Supabase project and add its URL/key in config.js. Do not publish with placeholder values.

SUPABASE SETUP
1. Create a Supabase project at https://supabase.com/.
2. In Project Settings → API, copy the Project URL and anon/publishable key into config.js. Never use the service_role/secret key in browser code.
3. Open SQL Editor in Supabase and run the full contents of supabase-setup.sql.
4. In Authentication → Providers, keep Email enabled. Disable public sign-ups (only an admin account should exist).
5. In Authentication → Users, create your own admin user with your email and a strong password.
6. Copy that user's UUID. In SQL Editor run: insert into public.admin_users (user_id) values ('YOUR-USER-UUID');
7. Deploy the whole folder to a static host (Netlify, Vercel or similar) over HTTPS. Keep all files and the assets folder together.
8. Visit /admin.html and sign in with the admin email/password.
9. Test the public contact form and verify the message appears in the dashboard.

SECURITY NOTES
- The public can insert a contact message but cannot read, update or delete messages.
- Only UUIDs added to admin_users can view/manage submissions.
- Keep public sign-ups disabled. Do not share admin credentials.
- The anon/publishable key is intended for browser use when Row Level Security is configured. The service_role key is secret and must never be used here.
- Add CAPTCHA / rate limiting before public launch to reduce spam. Supabase Auth protects dashboard access; use a strong unique password and enable MFA if available.

FUNCTIONALITY / LIMITATIONS
- Contact submissions are stored in Supabase Postgres.
- Dashboard supports login, message listing, search, read/unread state, reply-by-email and deletion.
- This is not a custom server. Supabase provides the hosted backend/database/authentication.
- Project descriptions and skill list are provisional; verify them and add real GitHub/LinkedIn links before publishing.
