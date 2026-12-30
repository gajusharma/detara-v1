# DETARA storefront + ERP
Next.js storefront at / and original DETARA ERP interface at /admin. ERP API routes are mounted under /api/erp/.
The original ERP action handlers are preserved; state, authentication sessions and media are privately persisted in Supabase PostgreSQL. The server uses an advisory transaction lock instead of a process-local fallback.
Products published from ERP are projected to products.erp_listing and checked against server-calculated configuration prices at checkout. Website orders are imported by UUID, and ERP order/payment/tracking updates are reflected in the existing orders table. Existing storefront product rows are deactivated once (not deleted) by erp/reset-existing-catalogue.sql; history and legacy ERP rows remain untouched.
Environment configuration: see .env.example. No passwords, database connection strings or payment keys belong in Git.
Product flow: Category → Design Selection → Metal → Diamond & Certificate → Photo & Video → Title & Description / SEO → Price & Save. Draft is not public; Live publishes.
Test: npm run build; node erp-integration-test.mjs. Tests use a disposable PostgreSQL-compatible database, not production.
Real payment gateway, live external notifications, carrier integration and other provider-dependent workflows are not claimed as connected.
