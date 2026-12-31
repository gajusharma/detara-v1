import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(
  `create role authenticated;create role anon;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;grant usage on schema auth to authenticated,anon;`,
);
await db.exec(fs.readFileSync("setup.sql", "utf8"));
const [u, v, t] = Array.from({ length: 3 }, () => crypto.randomUUID());
await db.exec(
  `insert into auth.users values ('${u}'),('${v}');insert into staff values ('${v}');set role authenticated;set test.uid='${u}'`,
);
const line = {
  id: "ring",
  origin: "Natural",
  carat: "1.00 ct",
  qty: 1,
  size: "H",
  metal: "14K yellow gold",
  price: 1290,
};
const checkout = (p) =>
  db.query("select checkout($1,$2,$3,$4)", [
    t,
    JSON.stringify({
      name: "Test",
      email: "test@example.org",
      address: "Demo address",
    }),
    JSON.stringify([p]),
    "Bank transfer",
  ]);
await assert.rejects(checkout({ ...line, price: 1 }), /Stock/);
await assert.rejects(checkout({ ...line, size: "Z" }), /size/);
await checkout(line);
await checkout(line);
const value = async (q) => (await db.query(q)).rows[0].v;
assert.equal(await value("select stock v from products where id='ring'"), 7);
await assert.rejects(
  db.exec(`select change_order('${t}','Paid','ABC')`),
  /Staff/,
);
await db.exec(
  `set test.uid='${v}';select change_order('${t}','Paid','ABC');select change_order('${t}','Cancel');`,
);
assert.equal(await value("select stock v from products where id='ring'"), 8);
await db.exec(`set role anon;set test.uid=''`);
await assert.rejects(db.exec("select * from orders"));
console.log(
  "PASS price, size, stock, retry, staff, manual payment, cancellation, privacy",
);
await db.close();
import Stripe from "stripe";
import { POST } from "./app/api/[task]/route.js";
Object.assign(process.env, {
  STRIPE_SECRET_KEY: "sk_test_placeholder",
  STRIPE_WEBHOOK_SECRET: "whsec_testfixture",
  SITE_URL: "http://localhost:3000",
  DATABASE_URL: "postgres://localhost/test",
});
const payload = JSON.stringify({ type: "unrelated.event", livemode: false });
const sign = (secret) =>
  Stripe.webhooks.generateTestHeaderString({ payload, secret });
const send = (secret) =>
  POST(
    new Request("http://localhost/api/stripe", {
      method: "POST",
      body: payload,
      headers: { "stripe-signature": sign(secret) },
    }),
    { params: { task: "stripe" } },
  );
assert.equal((await send("wrong")).status, 400);
assert.equal((await send(process.env.STRIPE_WEBHOOK_SECRET)).status, 200);
console.log("PASS Stripe signature rejection and signed event handling");

// Email callback handling: verify real sessions, recover from expired links.
const { authRedirect, readAuthCallback, callbackScreen } =
  await import("./app/auth-flow.mjs");
const authAssert = (await import("node:assert/strict")).default;
const live = "https://detara-v1.vercel.app";
authAssert.equal(authRedirect(live, "confirm"), live + "/?auth=confirm");
authAssert.deepEqual(
  readAuthCallback(
    live + "/?auth=confirm#error=access_denied&error_code=otp_expired",
  ),
  { mode: "confirm", error: "otp_expired" },
);
authAssert.equal(
  callbackScreen({ mode: "confirm", error: "otp_expired" }, null).page,
  "Verify email",
);
authAssert.equal(
  callbackScreen(
    { mode: "confirm", error: null },
    { user: { email_confirmed_at: "2026-12-31" } },
  ).page,
  "Email confirmed",
);
authAssert.equal(
  callbackScreen({ mode: "confirm", error: null }, null).page,
  "Verify email",
);
authAssert.equal(
  callbackScreen({ mode: "reset", error: "otp_expired" }, null).page,
  "Forgot password",
);
authAssert.equal(
  callbackScreen({ mode: "reset", error: null }, { user: {} }).page,
  "Reset password",
);
authAssert.equal(readAuthCallback(live + "/#Register"), null);
console.log(
  "PASS email redirects, confirmed sessions and expired link recovery",
);

// Account greeting: use verified profile/checkout identity, never email.
const { customerName } = await import("./app/account-name.mjs");
const customer = { id: "owner", email: "test@example.org" };
assert.equal(
  customerName({
    ...customer,
    user_metadata: { full_name: "  Maya   Patel ", first_name: "Old" },
  }),
  "Maya Patel",
);
assert.equal(
  customerName({
    ...customer,
    user_metadata: { first_name: "Maya", last_name: "Patel" },
  }),
  "Maya Patel",
);
assert.equal(
  customerName({ ...customer, user_metadata: { name: "Maya Patel" } }),
  "Maya Patel",
);
assert.equal(
  customerName({ ...customer, user_metadata: { full_name: customer.email } }),
  "",
);
assert.equal(
  customerName(customer, [
    {
      owner_id: "other",
      customer: { name: "Other Person", email: customer.email },
    },
    {
      owner_id: "owner",
      customer: { name: "Recipient", email: "other@example.org" },
    },
  ]),
  "",
);
assert.equal(
  customerName(customer, [
    {
      owner_id: "owner",
      customer: { name: "Maya Patel", email: "TEST@example.org" },
    },
  ]),
  "Maya Patel",
);
console.log("PASS customer display name and safe legacy fallback");

// Product cards show structured catalogue data instead of long SEO copy.
const { productCardDetails } = await import("./app/product-card-details.mjs");
const classic = {
  name: "Cushion Classic Solitaire Diamond Engagement Ring – Aria",
  category: "Rings",
  erp_listing: {
    shape: "Cushion",
    origin: ["Lab-Grown"],
    carats: ["0.25 ct"],
    description: "Long marketing description must not appear on the card.",
  },
};
assert.equal(
  productCardDetails(classic),
  "Cushion-cut diamond · Lab-grown · Engagement Rings",
);
assert.equal(
  productCardDetails({
    ...classic,
    erp_listing: { ...classic.erp_listing, origin: ["Natural", "Lab-grown"] },
  }),
  "Cushion-cut diamond · Natural / Lab-grown · Engagement Rings",
);
assert.equal(
  productCardDetails({
    name: "Plain Wedding Band",
    category: "Rings",
    erp_listing: { shape: "Round", origin: [""], carats: [] },
  }),
  "Wedding Bands",
);
assert.equal(
  productCardDetails({
    name: "Pendant",
    category: "Necklaces",
    erp_listing: { shape: "Round", origin: ["Natural"], carats: ["0.50 ct"] },
  }),
  "Round-cut diamond · Natural · Necklaces",
);
assert.equal(
  productCardDetails({
    category: "Earrings",
    description: "Pavé-set diamonds",
  }),
  "Pavé-set diamonds · Earrings",
);
assert.equal(
  productCardDetails({
    category: "Rings",
    description: "Long SEO text ".repeat(20),
  }),
  "Rings",
);
console.log("PASS compact product card details");
