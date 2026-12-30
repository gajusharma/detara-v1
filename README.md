# DETARA — storefront and Super Admin demo

Node 24, Next.js, Supabase Auth and PostgreSQL. Use only test data. No live payments. The frontend follows the Updated desktop and mobile references for the homepage, jewellery listings and ring gallery. Other flows are partial.

Install with npm ci. Supply NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY through hosting environment variables or .env.local. For a fresh Supabase project run setup.sql once in the SQL editor. patch.sql upgrades the original 12-product demo only. The existing demo already has both. Leave DATABASE_URL unset for an already provisioned database. Never commit any keys or account details.

Run npm test, npm run build, then npm start. For design-only local work NEXT_PUBLIC_PREVIEW=yes enables a static catalogue with submission disabled. Use /#ERP for staff. Grant staff only to a verified user by adding their auth.users UUID to public.staff through the database administrator. Test with a separate shopper account. No OTP at regular login.

Payment is deferred. Card checkout is disabled by the database and storefront. Bank transfer and concierge record pending demo orders. No money should be sent. No email fulfilment, automated refunds, manufacturing workflow or production readiness. Test stock and product-level prices are illustrative.
