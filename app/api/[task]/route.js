import Stripe from "stripe";
import postgres from "postgres";
import { createClient } from "@supabase/supabase-js";
let pool;
export async function POST(req, { params }) {
  const { task } = await params;
  const {
    STRIPE_SECRET_KEY: key,
    STRIPE_WEBHOOK_SECRET: secret,
    DATABASE_URL,

    SITE_URL,
  } = process.env;
  const reply = (x, status = 200) => Response.json(x, { status });
  if (!DATABASE_URL)
    return reply({ error: "Database connection missing" }, 503);
  const sql = (pool ??= postgres(DATABASE_URL, {
    prepare: false,
    ssl: "require",
    max: 2,
    idle_timeout: 10,
  }));
  try {
    let user, id;
    if (task !== "stripe") {
      const auth = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      );
      user = (
        await auth.auth.getUser(
          req.headers.get("authorization")?.slice(7) || "",
        )
      ).data.user;
      if (!user) return reply({ error: "Sign in again" }, 401);
      id = (await req.json()).id;
    }
    if (!key?.startsWith("sk_test_") || !secret || !SITE_URL)
      return reply({ error: "Stripe test configuration missing" }, 503);
    const stripe = new Stripe(key);
    if (task === "stripe") {
      let event;
      try {
        event = stripe.webhooks.constructEvent(
          await req.text(),
          req.headers.get("stripe-signature"),
          secret,
        );
      } catch {
        return reply({ error: "Invalid signature" }, 400);
      }
      if (
        event.livemode ||
        !["checkout.session.completed", "checkout.session.expired"].includes(
          event.type,
        )
      )
        return reply({});
      const s = event.data.object;
      if (s.metadata?.app !== "detara-demo") return reply({});
      await sql.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(hashtext('detara-erp-v1'))`;
        const [o] =
          await tx`select * from orders where id=${s.metadata.order} and method='Card' for update`;
        if (!o || o.status !== "Awaiting payment") return;
        if (s.currency !== "gbp" || s.amount_total !== o.total * 100)
          throw Error();
        if (event.type === "checkout.session.expired") {
          for (const i of o.items)
            await tx`update products set stock=stock+${i.qty} where id=${i.id}`;
          await tx`update orders set status='Expired' where id=${o.id}`;
        } else if (s.payment_status === "paid")
          await tx`update orders set status='Paid (test)',reference=${s.id} where id=${o.id}`;
      });
      return reply({ received: true });
    }
    if (task !== "pay") return reply({}, 404);
    const [o] =
      await sql`select * from orders where id=${id} and owner_id=${user.id} and method='Card' and status='Awaiting payment' and created>now()-interval '23 hours'`;
    if (!o) return reply({ error: "Order unavailable" }, 409);
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        payment_method_types: ["card"],
        metadata: { app: "detara-demo", order: id },
        line_items: o.items.map((i) => ({
          quantity: i.qty,
          price_data: {
            currency: "gbp",
            unit_amount: i.price * 100,
            product_data: {
              name: i.name,
              description: i.metal + " · " + i.size,
            },
          },
        })),
        success_url: SITE_URL + "/#Orders",
        cancel_url: SITE_URL + "/#Orders",
      },
      { idempotencyKey: "detara-" + id },
    );
    return reply({ url: session.url });
  } catch {
    return reply(
      { error: "Request failed. Check server configuration and retry." },
      500,
    );
  }
}
