"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import "./admin.css";
import Workflow from "./Workflow";
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://example.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "missing",
);
const paths = {
  Dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Orders: "M4 7h16l1 14H3z M8 9V6a4 4 0 0 1 8 0v3",
  Customers:
    "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4a4 4 0 0 1 0 7 M18 14q4 1 4 6",
  Enquiries: "M3 4h18v13H9l-6 4z M7 9h10 M7 12h6",
  Products: "M2 9l5-6h10l5 6-10 12z M2 9h20 M7 3l5 18 5-18",
  Categories: "M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",
  Inventory: "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7 5l9 5",
  Shop: "M4 12v9h16v-9 M2 10l3-7h14l3 7q-3 5-7 0-3 5-6 0-4 5-7 0 M10 21v-6h4v6",
  Exit: "M10 4H3v16h7 M8 12h13m-5-5 5 5-5 5",
  Menu: "M3 5h18 M3 12h18 M3 19h18",
  Refresh: "M21 4v6h-6 M3 20v-6h6 M21 10A9 9 0 0 0 5 6 M3 14a9 9 0 0 0 16 4",
  Sales: "M17 6a5 5 0 0 0-9 3v6q0 4-3 5h14 M5 12h10",
  Payment: "M2 5h20v14H2z M2 10h20 M6 15h4",
};
function Icon({ name }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || "M12 3l9 9-9 9-9-9z M9 12h6"} />
    </svg>
  );
}
const money = (n) => "£" + Number(n).toLocaleString("en-GB");
const date = (x) =>
  new Date(x).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const number = (o) => "DT-" + o.id.slice(0, 8).toUpperCase();
const groups = {
  Operations: [
    "Dashboard",
    "Orders",
    "Customers",
    "Enquiries",
    "Contacts",
    "Proposals",
    "Deadlines",
  ],
  Catalogue: [
    "Products",
    "Categories",
    "Inventory",
    "Diamonds",
    "Metal ledger",
  ],
  Manufacturing: [
    "CAD",
    "Procurement",
    "Materials",
    "Production",
    "Vendors",
    "QC",
    "Certificates",
    "Hallmarking",
  ],
  Fulfilment: ["Shipping", "Customs", "After-sales", "Returns"],
  Finance: ["Vendor invoices", "Costs", "Rate card", "Reports", "Credits"],
  Growth: ["Leads", "VIP clients", "Partners", "Announcements", "History"],
};
const pages = Object.values(groups).flat();
async function read(q) {
  const { data, error } = await q;
  if (error) throw error;
  return data;
}
export default function Admin() {
  const [rows, setRows] = useState([]),
    [events, setEvents] = useState([]);
  const [role, R] = useState("loading"),
    [page, P] = useState("Dashboard"),
    [products, L] = useState([]),
    [orders, O] = useState([]),
    [inbox, I] = useState([]),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [query, Q] = useState(""),
    [menu, M] = useState(false),
    [detail, D] = useState(null),
    [notice, N] = useState(""),
    [period, T] = useState(7);
  async function refresh() {
    const [l, o, i] = await Promise.all(
      ["products", "orders", "enquiries"].map((t) =>
        read(
          db
            .from(t)
            .select()
            .order(t === "products" ? "name" : "created", {
              ascending: t === "products",
            }),
        ),
      ),
    );
    const [records, history] = await Promise.all([
      read(
        db.from("erp_records").select().order("updated", { ascending: false }),
      ),
      read(
        db
          .from("erp_events")
          .select()
          .order("id", { ascending: false })
          .limit(200),
      ),
    ]);
    setRows(records);
    setEvents(history);
    L(l);
    O(o);
    I(i);
  }
  async function work(fn) {
    if (busy) return;
    B(true);
    E("");
    N("");
    try {
      await fn();
    } catch (e) {
      E(e.message || "Could not complete this action.");
      R((x) => (x === "loading" ? "login" : x));
    } finally {
      B(false);
    }
  }
  async function open(session) {
    if (!session) {
      R("login");
      return;
    }
    if (!(await read(db.rpc("is_staff")))) {
      R("denied");
      return;
    }
    await refresh();
    R("staff");
  }
  useEffect(() => {
    const route = () => {
      let p = decodeURIComponent(location.hash.slice(1));
      P(pages.includes(p) ? p : "Dashboard");
      D(null);
      Q("");
      M(false);
      N("");
      E("");
    };
    route();
    window.addEventListener("hashchange", route);
    work(async () => open((await read(db.auth.getSession())).session));
    const { data } = db.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        R("login");
        L([]);
        O([]);
        I([]);
        setRows([]);
        setEvents([]);
        D(null);
      }
    });
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("hashchange", route);
    };
  }, []);
  useEffect(() => {
    if (role !== "staff") return;
    const timer = setInterval(() => {
      if (!document.hidden && !busy && !detail)
        refresh().catch((e) => E(e.message));
    }, 20000);
    return () => clearInterval(timer);
  }, [role, busy, detail]);
  function go(p, q = "") {
    history.pushState({}, "", p === "Dashboard" ? "/admin" : "/admin#" + p);
    P(p);
    Q(q);
    D(null);
    M(false);
    N("");
    E("");
    window.scrollTo(0, 0);
  }
  function logout() {
    work(async () => {
      await read(db.auth.signOut({ scope: "local" }));
      R("login");
    });
  }
  function submit(fn) {
    return (e) => {
      e.preventDefault();
      let f = Object.fromEntries(new FormData(e.currentTarget));
      work(() => fn(f));
    };
  }
  const logo = (
    <div className="brand">
      DETARA<small>ERP · SUPER ADMIN</small>
    </div>
  );
  const message = (
    <>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
    </>
  );
  if (role !== "staff")
    return (
      <div className="erp gate">
        <div className="gateArt">{logo}</div>
        <div className="entry">
          <div>
            <small>DETARA　 /　 ADMINISTRATION</small>
            <h1>
              {role === "loading"
                ? "Opening workspace…"
                : role === "denied"
                  ? "Staff access required"
                  : "Admin sign in"}
            </h1>
            {message}
            {role === "login" && (
              <form
                onSubmit={submit(async (f) => {
                  let email = f.email.trim().toLowerCase();
                  if (!email.split("@").pop().includes("."))
                    email += ".invalid";
                  const d = await read(
                    db.auth.signInWithPassword({ email, password: f.password }),
                  );
                  await open(d.session);
                })}
              >
                <label>
                  Admin ID or email
                  <input
                    name="email"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck="false"
                  />
                </label>
                <label>
                  Password
                  <input
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                  />
                </label>
                <button disabled={busy} className="primary">
                  {busy ? "Signing in…" : "Sign in　→"}
                </button>
              </form>
            )}
            {role === "denied" && (
              <button onClick={logout}>Sign out and switch account</button>
            )}
            <a href="/">←　Back to storefront</a>
          </div>
        </div>
      </div>
    );
  const customers = [...new Set(orders.map((o) => o.customer.email))],
    categories = [...new Set(products.map((p) => p.category))];
  const pending = orders.filter((o) => o.status === "Awaiting payment"),
    paid = orders.filter((o) =>
      ["Paid (test)", "Shipped", "Delivered"].includes(o.status),
    ),
    sum = (a) => a.reduce((s, o) => s + o.total, 0);
  const counts = {
    Orders: orders.length,
    Customers: customers.length,
    Enquiries: inbox.filter((i) => !i.done).length,
    Products: products.length,
    Categories: categories.length,
    Inventory: products.reduce((s, p) => s + p.stock, 0),
  };
  const match = (...values) =>
    values.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  const stats = [
    ["Test sales", money(sum(paid)), "Sales", "Orders"],
    ["Total orders", counts.Orders, "Orders", "Orders"],
    [
      "Pending payments",
      pending.length,
      "Payment",
      "Orders",
      "Awaiting payment",
    ],
    ["Open enquiries", counts.Enquiries, "Enquiries", "Enquiries", "Open"],
  ];
  const stock = categories.map((c) => {
    let a = products.filter((p) => p.category === c);
    return [c, a.length, a.reduce((n, p) => n + p.stock, 0)];
  });
  const days = Array.from({ length: period }, (_, i) => {
    let d = new Date();
    d.setDate(d.getDate() + i - period + 1);
    return [
      d.toLocaleDateString("en-GB", { month: "short", day: "numeric" }),
      sum(
        paid.filter(
          (o) => new Date(o.created).toDateString() === d.toDateString(),
        ),
      ),
    ];
  });
  const max = Math.max(1, ...days.map((d) => d[1]));
  const empty = (t) => (
    <div className="empty">{query ? "No matches for this search." : t}</div>
  );
  function orderRows(rows) {
    return rows.length ? (
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {["Order", "Customer", "Date", "Amount", "Status", ""].map(
                (x) => (
                  <th key={x}>{x}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td>
                  <button onClick={() => D(o)}>{number(o)}</button>
                </td>
                <td>{o.customer.name}</td>
                <td>{date(o.created)}</td>
                <td>{money(o.total)}</td>
                <td>
                  <span
                    className={
                      o.status === "Awaiting payment" ? "tag wait" : "tag"
                    }
                  >
                    {o.status}
                  </span>
                </td>
                <td>
                  <button aria-label={"View " + number(o)} onClick={() => D(o)}>
                    →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      empty("New orders will appear here after checkout.")
    );
  }
  return (
    <div className="erp shell">
      {menu && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => M(false)}
        />
      )}
      <div className={"rail " + (menu ? "opened" : "")}>
        {logo}
        {Object.entries(groups).map(([name, items]) => (
          <div key={name}>
            <small>{name}</small>
            {items.map((p) => (
              <button
                key={p}
                aria-current={page === p ? "page" : undefined}
                onClick={() => go(p)}
              >
                <Icon name={p} />
                {p}
                {p !== "Dashboard" && (
                  <em>
                    {counts[p] ??
                      (p === "History"
                        ? events.length
                        : p === "Reports"
                          ? orders.length
                          : p === "Deadlines"
                            ? rows.filter(
                                (r) =>
                                  r.due &&
                                  ![
                                    "Delivered",
                                    "Approved",
                                    "Resolved",
                                    "Closed",
                                    "Finished",
                                    "Passed",
                                    "Received",
                                    "Settled",
                                    "Archived",
                                    "Retired",
                                    "Accepted",
                                    "Declined",
                                    "Won",
                                    "Lost",
                                    "Set",
                                    "Cleared",
                                    "Verified",
                                    "Hallmarked",
                                    "Reconciled",
                                    "Paused",
                                    "Recorded",
                                  ].includes(r.stage),
                              ).length
                            : rows.filter((r) => r.kind === p).length)}
                  </em>
                )}
              </button>
            ))}
          </div>
        ))}
        <div className="foot">
          <a href="/">
            <Icon name="Shop" />
            View storefront
          </a>
          <button onClick={logout}>
            <Icon name="Exit" />
            Sign out
          </button>
        </div>
      </div>
      <div className="desk">
        <div className="bar">
          <button className="hamb" aria-label="Menu" onClick={() => M(true)}>
            <Icon name="Menu" />
          </button>
          Admin　/　{page}
          <button
            disabled={busy}
            className="refresh"
            onClick={() =>
              work(async () => {
                await refresh();
                N("Data refreshed.");
              })
            }
            aria-label="Refresh"
          >
            <Icon name="Refresh" />
          </button>
          <span className="avatar">SA</span> Super Admin
        </div>
        <div className="work">
          <div className="top">
            <h1>{page}</h1>
            {page !== "Dashboard" && (
              <input
                type="search"
                aria-label="Search"
                placeholder={"Search " + page.toLowerCase()}
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            )}
          </div>
          {message}
          <Workflow
            key={page}
            {...{
              page,
              rows,
              events,
              db,
              orders,
              products,
              read,
              refresh,
              match,
              work,
              busy,
              N,
              go,
            }}
          />
          {page === "Dashboard" && (
            <>
              <div className="stats">
                {stats.map(([t, v, icon, target, q]) => (
                  <button key={t} onClick={() => go(target, q)}>
                    <Icon name={icon} />
                    {t}
                    <strong>{v}</strong>
                  </button>
                ))}
              </div>
              <div className="insights">
                <div className="panel">
                  <div className="cap">
                    <h2>Sales overview</h2>
                    <select value={period} onChange={(e) => T(+e.target.value)}>
                      <option value="7">Last 7 days</option>
                      <option value="30">Last 30 days</option>
                    </select>
                  </div>
                  <div className="plot">
                    {days.map(([d, v], i) => (
                      <div key={d} title={d + " · " + money(v)}>
                        <i style={{ height: (v / max) * 100 + "%" }} />
                        {(period === 7 || i % 6 === 0) && <span>{d}</span>}
                      </div>
                    ))}
                    {max === 1 && !days.some((d) => d[1]) && (
                      <p>No paid orders in this period</p>
                    )}
                  </div>
                </div>
                <div className="panel">
                  <div className="cap">
                    <h2>Stock by category</h2>
                    <button onClick={() => go("Inventory")}>View all →</button>
                  </div>
                  {stock.map(([c, n, v]) => (
                    <button
                      className="stock"
                      key={c}
                      onClick={() => go("Inventory", c)}
                    >
                      {c}
                      <b>{v}</b>
                      <div>
                        <i
                          style={{
                            width:
                              (v / Math.max(1, ...stock.map((a) => a[2]))) *
                                100 +
                              "%",
                          }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="panel">
                <div className="cap">
                  <h2>Recent orders</h2>
                  <button onClick={() => go("Orders")}>View orders →</button>
                </div>
                {orderRows(orders.slice(0, 5))}
              </div>
            </>
          )}
          {page === "Orders" && (
            <div className="panel">
              {orderRows(
                orders.filter((o) =>
                  match(number(o), o.customer.email, o.customer.name, o.status),
                ),
              )}
            </div>
          )}
          {page === "Customers" && (
            <div className="panel">
              {customers
                .filter((e) =>
                  match(
                    e,
                    orders.find((o) => o.customer.email === e).customer.name,
                  ),
                )
                .map((e) => {
                  const a = orders.filter((o) => o.customer.email === e);
                  return (
                    <button
                      key={e}
                      className="line"
                      onClick={() => go("Orders", e)}
                    >
                      <b>{a[0].customer.name}</b>
                      {e}
                      <span>{a.length} orders　→</span>
                    </button>
                  );
                })}
              {!customers.length &&
                empty("Customer records appear with orders.")}
            </div>
          )}
          {page === "Categories" && (
            <div className="panel">
              {stock
                .filter(([c]) => match(c))
                .map(([c, n, v]) => (
                  <button
                    key={c}
                    className="line"
                    onClick={() => go("Products", c)}
                  >
                    <b>{c}</b>
                    {n} products<span>{v} units　→</span>
                  </button>
                ))}
            </div>
          )}
          {page === "Enquiries" && (
            <div className="panel">
              {inbox
                .filter((i) =>
                  match(
                    ...Object.values(i.details),
                    i.done ? "Resolved" : "Open",
                  ),
                )
                .map((i) => (
                  <div key={i.id} className="line">
                    <div>
                      <b>{i.details.request}</b>
                      <p>
                        {Object.entries(i.details)
                          .filter(([k]) => k !== "request")
                          .map(([k, v]) => k + " · " + v)
                          .join("　/　")}
                      </p>
                      {date(i.created)}
                    </div>
                    {i.done ? (
                      <span>Resolved</span>
                    ) : (
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={() =>
                          work(async () => {
                            await read(
                              db
                                .from("enquiries")
                                .update({ done: true })
                                .eq("id", i.id)
                                .select()
                                .single(),
                            );
                            await refresh();N("Resolution confirmed in database.");
                          })
                        }
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                ))}
              {!inbox.length && empty("No enquiries yet.")}
            </div>
          )}
          {["Products", "Inventory"].includes(page) && (
            <div className="panel">
              {products
                .filter((p) => match(p.name, p.category))
                .map((p) => (
                  <form
                    className="line"
                    key={p.id + page + p.price + p.stock + p.active}
                    onSubmit={submit(async (f) => {
                      const data = { stock: +f.stock };
                      if (page === "Products")
                        Object.assign(data, {
                          price: +f.price,
                          active: !!f.active,
                        });
                      await read(
                        db
                          .from("products")
                          .update(data)
                          .eq("id", p.id)
                          .eq("price", p.price)
                          .eq("stock", p.stock)
                          .eq("active", p.active)
                          .select()
                          .single(),
                      );
                      const saved = await read(
                        db.from("products").select().eq("id", p.id).single(),
                      );
                      if (
                        !Object.keys(data).every(
                          (key) => saved[key] === data[key],
                        )
                      )
                        throw Error("Product changed. Refresh before saving.");
                      await refresh();
                      N(p.name + " · Confirmed in database.");
                    })}
                  >
                    <img src={"/updated/" + p.id + ".webp"} alt="" />
                    <div className="title">
                      {p.name}
                      <p>{p.category}</p>
                    </div>
                    {page === "Products" && (
                      <>
                        <label>
                          Visible{" "}
                          <input
                            type="checkbox"
                            defaultChecked={p.active}
                            name="active"
                          />
                        </label>
                        <label>
                          Price (£)
                          <input
                            required
                            type="number"
                            min="1"
                            name="price"
                            defaultValue={p.price}
                          />
                        </label>
                      </>
                    )}
                    <label>
                      Stock
                      <input
                        required
                        type="number"
                        min="0"
                        name="stock"
                        defaultValue={p.stock}
                      />
                    </label>
                    <button disabled={busy} className="primary">
                      Save
                    </button>
                  </form>
                ))}
            </div>
          )}
        </div>
      </div>
      {detail && (
        <>
          <button
            className="shade"
            aria-label="Close details"
            onClick={() => D(null)}
          />
          <div role="dialog" aria-label="Order details" className="drawer">
            <div className="cap">
              <h2>{number(detail)}</h2>
              <button onClick={() => D(null)}>Close ×</button>
            </div>
            <p>
              {detail.status} · {detail.method}
            </p>
            <h3>{detail.customer.name}</h3>
            {detail.customer.email}
            <p>{detail.customer.address}</p>
            {detail.items.map((i, j) => (
              <p key={j}>
                {i.qty} × {i.name} · {i.metal} · {i.size} {i.origin} {i.carat}
              </p>
            ))}
            <h2>{money(detail.total)}</h2>
            <p>
              {detail.milestone} {detail.tracking}
            </p>
            {rows
              .filter((r) => r.order_id === detail.id)
              .map((r) => (
                <p key={r.id}>
                  {r.kind} · {r.stage} · {r.fields[0]}
                </p>
              ))}
            {["Paid (test)", "Shipped"].includes(detail.status) && (
              <p>
                {["CAD", "Production", "QC", "Shipping"].map((p) => (
                  <button key={p} onClick={() => go(p)}>
                    {" "}
                    {p} ↗　
                  </button>
                ))}
              </p>
            )}
            <button onClick={() => window.print()}>
              Print order / Save as PDF
            </button>
            {["Awaiting payment", "Paid (test)"].includes(detail.status) && (
              <form
                onSubmit={submit(async (f) => {
                  if (
                    f.action === "Cancel" &&
                    !window.confirm("Cancel this order and restore stock?")
                  )
                    return;
                  await read(
                    db.rpc("change_order", {
                      token: detail.id,
                      action: f.action,
                      ref: f.reference || null,
                    }),
                  );
                  const saved = await read(
                    db.from("orders").select().eq("id", detail.id).single(),
                  );
                  if (
                    saved.status !==
                    (f.action === "Paid" ? "Paid (test)" : "Cancelled")
                  )
                    throw Error("Order change unconfirmed");
                  await refresh();
                  D(null);
                  N("Order confirmed in database.");
                })}
              >
                {detail.status === "Awaiting payment" &&
                  detail.method !== "Card" && (
                    <label>
                      Payment reference
                      <input name="reference" minLength="3" maxLength="80" />
                    </label>
                  )}
                <select name="action" required defaultValue="">
                  <option value="" disabled>
                    Choose an action
                  </option>
                  {detail.status === "Awaiting payment"
                    ? detail.method !== "Card" && <option>Paid</option>
                    : null}
                  {detail.method !== "Card" && detail.status !== "Shipped" && (
                    <option>Cancel</option>
                  )}
                </select>
                {!(detail.method === "Card") && (
                  <button disabled={busy} className="primary">
                    Update order
                  </button>
                )}
              </form>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        </>
      )}
    </div>
  );
}
