"use client";
import { Home, Cats, Trust, FAQ, Bottom, catalog } from "./store";
const preview = process.env.NEXT_PUBLIC_PREVIEW === "yes";
const photo = (id, alt = "") => (
  <img src={"/updated/" + id + ".webp"} alt={alt} />
);
import { useState as state, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const db = url && key ? createClient(url, key) : null;
const money = (n) => "£" + n.toLocaleString("en-GB");
const cats = ["All jewellery", "Rings", "Earrings", "Necklaces", "Bracelets"];
const total = (b) => b.reduce((n, p) => n + p.price * p.qty, 0);
const pic = (id, alt = "") => <img src={"/" + id + ".jpg"} alt={alt} />;
const serial = (o) => "DT-" + o.id.slice(0, 8).toUpperCase();
async function read(query) {
  let { error, data } = await query;
  if (error) throw Error(error.message);
  return data;
}
async function api(task, id) {
  let token = (await db.auth.getSession()).data.session?.access_token;
  let r = await fetch("/api/" + task, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id }),
  });
  let d = await r.json();
  if (!r.ok) throw Error(d.error);
  return d;
}
export default function Shop() {
  const [page, P] = state("Home"),
    [list, L] = state([]),
    [bag, B] = state([]),
    [hearts, H] = state([]),
    [user, U] = state(null),
    [err, E] = state(""),
    [busy, D] = state(false),
    [search, S] = state(""),
    [orders, O] = state([]),
    [inbox, I] = state([]),
    [staff, A] = state(false),
    [sort, T] = state("Featured"),
    [payment, M] = state("Bank transfer"),
    [delivery, F] = state({}),
    [ready, R] = state(false);
  const token = useRef(null),
    back = useRef("Account");
  const product = list.find((p) => p.id === page),
    erp = page.startsWith("ERP");
  const [menu, show] = state(false),
    [filter, filterBy] = state(""),
    [recent, remember] = state([]),
    [sel, choose] = state({});
  function go(x) {
    show(false);
    filterBy("");
    choose({});
    if (list.some((i) => i.id === x))
      remember((old) => [x, ...old.filter((i) => i !== x)].slice(0, 4));
    location.hash = encodeURIComponent(x);
    P(x);
    E("");
    window.scrollTo(0, 0);
  }
  async function run(fn) {
    if (busy) return;
    D(true);
    E("");
    try {
      if (!db && !preview) throw Error("Connect Supabase to continue.");
      await fn();
    } catch (e) {
      E(e.message);
    } finally {
      D(false);
    }
  }
  async function refresh(u = user, admin = staff) {
    L(
      (await read(db.from("products").select().order("name"))).map((p) => ({
        ...catalog.find((c) => c.id === p.id),
        ...p,
      })),
    );
    if (u)
      O(
        await read(
          db.from("orders").select().order("created", { ascending: false }),
        ),
      );
    if (admin)
      I(
        await read(
          db.from("enquiries").select().order("created", { ascending: false }),
        ),
      );
  }
  async function load(u) {
    U(u);
    let a = false;
    if (u) {
      a = await read(db.rpc("is_staff"));
      A(a);
      const saved = await read(db.from("saved").select().maybeSingle());
      const items = [...(saved?.bag || []), ...bag],
        likes = [...new Set([...(saved?.hearts || []), ...hearts])];
      await save(items, likes, u);
    }
    await refresh(u, a);
    R(true);
  }
  useEffect(() => {
    const route = () => {
      P(decodeURIComponent(location.hash.slice(1)) || "Home");
      window.scrollTo(0, 0);
    };
    route();
    window.addEventListener("hashchange", route);
    if (preview) {
      L(catalog);
      R(true);
    } else
      run(async () => load((await db.auth.getSession()).data.session?.user));
    return () => window.removeEventListener("hashchange", route);
  }, []);
  useEffect(() => {
    if (!user || !(erp || page === "Orders")) return;
    let timer = setInterval(() => refresh().catch((e) => E(e.message)), 8000);
    return () => clearInterval(timer);
  }, [page, user, staff]);
  async function save(b, h = hearts, u = user) {
    if (u)
      await read(
        db.from("saved").upsert({ owner_id: u.id, bag: b, hearts: h }),
      );
    B(b);
    H(h);
    token.current = null;
  }
  function heart(p) {
    return (
      <button
        type="button"
        className="heart"
        aria-label="Toggle wishlist"
        onClick={() =>
          run(() =>
            save(
              bag,
              hearts.includes(p.id)
                ? hearts.filter((i) => i !== p.id)
                : [...hearts, p.id],
            ),
          )
        }
      >
        {hearts.includes(p.id) ? "♥" : "♡"}
      </button>
    );
  }
  function grid(items, editorial = false) {
    let cards = items.map((p) => {
      let spec = catalog.find((i) => i.id === p.id) || p;
      return (
        <article key={p.id}>
          {heart(p)}
          <button onClick={() => go(p.id)}>
            {photo(p.id, p.name)}
            <div className="swatches">
              {["white", "yellow", "rose", "platinum"].map((m) => (
                <i
                  key={m}
                  className={
                    spec.metal?.toLowerCase().includes(m) ? "selected" : ""
                  }
                />
              ))}
              {spec.metal}
            </div>
            {p.name}
            <small>{spec.description}</small>
            <strong>{money(p.price)}</strong>
            {!p.stock && <small>Sold out</small>}
          </button>
        </article>
      );
    });
    if (editorial && cards.length > 4) {
      let e = page === "Earrings";
      cards.splice(
        4,
        0,
        <div key="story" className="promo">
          {!e && pic("ear_life")}
          <div>
            <small>THE STYLING EDIT</small>
            <h3>{e ? "The ear stack" : "On the ear"}</h3>
            <p>From a close-fitting huggie to a diamond drop.</p>
            <button onClick={() => go(e ? "lune" : "Earrings")}>
              Explore {e ? "huggies" : "earrings"} →
            </button>
          </div>
          {e && pic("styling_ear")}
        </div>,
      );
      cards.push(
        <div key="custom" className="promo pale">
          {pic(e ? "ear_life" : "diamond")}
          <div>
            <small>CUSTOM JEWELLERY</small>
            <h3>Make it yours</h3>
            <button onClick={() => go("Custom jewellery")}>
              Start a design →
            </button>
          </div>
        </div>,
      );
    }
    return <div className="grid products">{cards}</div>;
  }
  const button = (label, x = label) => (
    <button type="button" onClick={() => go(x)}>
      {label}
    </button>
  );
  function form(fn) {
    return (e) => {
      e.preventDefault();
      if (preview && !product) {
        E("Preview only. Submissions are disabled.");
        return;
      }
      let f = Object.fromEntries(new FormData(e.currentTarget));
      run(() => fn(f));
    };
  }
  const field = (name, type = "text", value = "") => (
    <label>
      {name}
      <input
        name={name}
        required
        type={type}
        defaultValue={value}
        minLength={type === "password" ? 8 : undefined}
      />
    </label>
  );
  const pay = async (id) => {
    location.href = (await api("pay", id)).url;
  };
  function order(o) {
    return (
      <section key={o.id}>
        <div className="row">
          <b>{serial(o)}</b>
          {o.status}
        </div>
        <p>
          {new Date(o.created).toLocaleDateString("en-GB")} · {o.method} ·{" "}
          {o.customer.name}
        </p>
        {o.items.map((i, j) => (
          <div key={j}>
            {i.qty} × {i.name} · {i.metal} · {i.size} {i.origin} {i.carat}
          </div>
        ))}
        <h3>{money(o.total)}</h3>
        <p>
          {o.customer.address} · {o.customer.email}
        </p>
        {!erp &&
          o.status === "Awaiting payment" &&
          (o.method === "Card" ? (
            <button className="cta" onClick={() => run(() => pay(o.id))}>
              Continue test payment
            </button>
          ) : (
            <p>
              {o.method === "Bank transfer"
                ? "Demo bank transfer · Use " +
                  serial(o) +
                  " as reference. Do not send funds."
                : "Awaiting concierge follow-up."}
            </p>
          ))}
        {erp &&
          ["Awaiting payment", "Paid (test)", "Shipped"].includes(o.status) && (
            <form
              onSubmit={form(async (f) => {
                await read(
                  db.rpc("change_order", {
                    token: o.id,
                    action: f.action,
                    ref: f.reference || null,
                  }),
                );
                await refresh();
              })}
            >
              {o.status === "Awaiting payment" &&
                o.method !== "Card" &&
                field("reference")}
              {o.status === "Awaiting payment" && o.method === "Card" ? (
                <p>Awaiting Stripe confirmation</p>
              ) : (
                <>
                  <select name="action">
                    {o.status === "Awaiting payment" ? (
                      <option>Paid</option>
                    ) : o.status === "Shipped" ? (
                      <option>Delivered</option>
                    ) : (
                      <option>Shipped</option>
                    )}
                    {o.method !== "Card" && o.status !== "Shipped" && (
                      <option>Cancel</option>
                    )}
                  </select>
                  <button className="cta">Update order</button>
                </>
              )}
            </form>
          )}
      </section>
    );
  }
  const nav = (
    <>
      <button onClick={() => go("Search")}>⌕　Search jewellery</button>
      <button className="logo" onClick={() => go("Home")}>
        DETARA
      </button>
      <div>
        {button("Concierge")}
        {button("Account", user ? "Account" : "Login")}
        {button("Wishlist")}
        {button("Bag (" + bag.reduce((s, i) => s + i.qty, 0) + ")", "Bag")}
      </div>
    </>
  );
  function screen() {
    if (!ready)
      return (
        <h2>
          {err ? "Store connection unavailable" : "Opening the collection…"}
        </h2>
      );
    if (page === "Home")
      return <Home go={go} list={list} grid={grid} recent={recent} />;
    if (
      preview &&
      ["Login", "Account", "Register", "ERP", "Orders"].includes(page)
    )
      return (
        <div className="compact">
          <h2>Sign in</h2>
          <p>Account access is disabled for this storefront preview.</p>
          {button("Continue shopping →", "All jewellery")}
        </div>
      );
    if (
      [
        ...cats,
        "Men’s jewellery",
        "Search",
        "Wishlist",
        "KISS Collection",
      ].includes(page)
    ) {
      let items = list.filter(
        (p) =>
          p.active &&
          (page === "Search"
            ? p.name.toLowerCase().includes(search.toLowerCase())
            : page === "Wishlist"
              ? hearts.includes(p.id)
              : page === "KISS Collection"
                ? p.name.startsWith("Kiss")
                : page === "Men’s jewellery"
                  ? p.id === "signet"
                  : page === "All jewellery" || p.category === page),
      );
      const all = page === "All jewellery",
        ears = page === "Earrings";
      if (ears || all)
        items = (
          ears
            ? "kiss_drop lune nora halo elan astrid alba stud"
            : "ring kiss_drop pendant cuff stud eternity dome tennis fleur signet chain elan"
        )
          .split(" ")
          .map((id) => items.find((p) => p.id === id))
          .filter(Boolean);
      if (filter)
        items = items.filter((p) =>
          filter === "Under £1,000"
            ? p.price < 1000
            : filter === "£1,000 and up"
              ? p.price >= 1000
              : p.name.includes(filter),
        );
      if (sort !== "Featured")
        items.sort(
          (a, b) => (a.price - b.price) * (sort === "Lowest price" ? 1 : -1),
        );
      return (
        <>
          <div className="crumb">
            {button("Home")}　/　{page}
          </div>
          {all ? (
            <>
              <div className="wide collection">
                <div>
                  <h1>All jewellery</h1>
                  <p>
                    Discover fine diamonds and enduring gold, from everyday
                    essentials to pieces for life’s defining moments.
                  </p>
                </div>
                {pic("collection")}
              </div>
              <Cats go={go} title="Explore by category" />
            </>
          ) : ears ? (
            <div className="earhead">
              <div>
                <h1>Earrings</h1>
                <p>
                  Choose a style by how it sits on the ear, from close-fitting
                  huggies to a diamond drop.
                </p>
                <button onClick={() => filterBy("")}>ALL EARRINGS</button>
              </div>
              {["Studs", "Hoops", "Drop", "Huggies"].map((s, i) => (
                <button key={s} onClick={() => filterBy(s)}>
                  {pic(
                    ["stud_life", "hoop_life", "drop_life", "huggie_life"][i],
                  )}
                  {s === "Drop" ? "Drops" : s}　→
                </button>
              ))}
            </div>
          ) : (
            <h1>{page}</h1>
          )}
          {page === "Search" && (
            <input
              autoFocus
              placeholder="Search by name"
              value={search}
              onChange={(e) => S(e.target.value)}
            />
          )}
          <div className="tools">
            <select
              aria-label="Filters"
              value={filter}
              onChange={(e) => filterBy(e.target.value)}
            >
              <option value="">Filters ＋</option>
              {[
                "Under £1,000",
                "£1,000 and up",
                ...(ears ? ["Studs", "Hoops", "Drop", "Huggies"] : []),
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            {items.length} {ears ? "pairs" : "pieces"}
            <span>Sort by</span>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => T(e.target.value)}
            >
              {["Featured", "Lowest price", "Highest price"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {grid(items, all || ears)}
          <center className="totop">
            <button onClick={() => window.scrollTo(0, 0)}>
              Back to top　↑
            </button>
          </center>
          {ears && (
            <>
              <div className="wide faq">
                <div>
                  <h2>Finding your fit</h2>
                  <p>
                    A few measurements can help you picture how a pair will sit
                    on your ear.
                  </p>
                </div>
                <FAQ
                  data={[
                    [
                      "How close should a huggie sit?",
                      "Measure from your piercing to the edge of your lobe. Choose an inner diameter slightly larger than that distance.",
                    ],
                    [
                      "How long will a drop earring look?",
                      "Measure from the piercing to where you want the earring to end.",
                    ],
                    [
                      "What does total carat weight mean?",
                      "The combined weight of the diamonds in the pair.",
                    ],
                  ]}
                />
              </div>
              <Cats title="Explore more jewellery" go={go} />
            </>
          )}
          <Trust />
        </>
      );
    }
    if (product?.active) {
      let p = product,
        r = p.category === "Rings",
        sizes = r
          ? [..."HIJKLMNOPQRST"]
          : p.category === "Bracelets"
            ? ["15 cm", "16 cm", "17 cm", "18 cm", "19 cm"]
            : null;
      return (
        <>
          <p>
            Home　 /　 {button(p.category)}　 /　 {p.name}
          </p>
          <div className="pdp detail" key={p.id}>
            <div className="gallery">
              {photo(p.id, p.name)}
              <div className="zoom">{photo(p.id)}</div>
              {pic(
                r
                  ? "campaign"
                  : p.category === "Earrings"
                    ? "ear_life"
                    : p.category === "Necklaces"
                      ? "neck_life"
                      : "collection",
              )}
              {pic("craft")}
              <p>Shown in {sel.metal || "14K yellow gold"}</p>
              <a
                href={"/updated/" + p.id + ".webp"}
                target="_blank"
                rel="noreferrer"
              >
                View full gallery ↗
              </a>
            </div>
            <form
              onChange={(e) =>
                choose(Object.fromEntries(new FormData(e.currentTarget)))
              }
              onSubmit={form(async (f) => {
                await save([
                  ...bag,
                  {
                    ...f,
                    id: p.id,
                    name: p.name,
                    price: p.price,
                    qty: 1,
                    size: f.size || "One size",
                  },
                ]);
                go("Bag");
              })}
            >
              <div className="overview">
                <small>KISS COLLECTION　 /　 {p.category.toUpperCase()}</small>
                <h1>{p.name}</h1>
                {p.id === "ring" && (
                  <p>
                    An oval diamond sits above a slim gold band, with four fine
                    claws framing the stone.
                  </p>
                )}
                <div className="row">
                  <h2>{money(p.price)}</h2>
                  {p.stock ? "● In stock" : "Sold out"}
                </div>
                <p>{p.description}</p>
              </div>
              {r && p.id !== "dome" && (
                <>
                  {[
                    ["origin", "Diamond origin", ["Natural", "Lab-grown"]],
                    [
                      "carat",
                      "Centre diamond carat",
                      true
                        ? [
                            "0.25 ct",
                            "0.50 ct",
                            "0.70 ct",
                            "1.00 ct",
                            "1.50 ct",
                            "2.00 ct",
                          ]
                        : ["1.00 ct", "0.50 ct", "0.75 ct", "1.50 ct"],
                    ],
                  ].map(([key, title, values]) => (
                    <div key={key}>
                      {title}
                      <div className="choices">
                        {values.map((v, j) => (
                          <label key={v}>
                            <input
                              name={key}
                              type="radio"
                              defaultChecked={
                                key === "carat"
                                  ? v === "1.00 ct"
                                  : v === "Lab-grown"
                              }
                              value={v}
                            />
                            {v}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              )}
              Metal type
              <div className="choices">
                {[
                  "14K white",
                  "14K yellow",
                  "14K rose",
                  "18K white",
                  "18K yellow",
                  "18K rose",
                ].map((m, i) => (
                  <label key={m}>
                    <input
                      type="radio"
                      name="metal"
                      defaultChecked={i === 1}
                      value={m + " gold"}
                    />
                    {m} gold
                  </label>
                ))}
              </div>
              {sizes && (
                <>
                  {r ? "Ring size * · US / UK" : "Bracelet length"}
                  <div className="choices sizes">
                    {sizes.map((s, i) => (
                      <label key={s}>
                        <input required type="radio" name="size" value={s} />
                        {r ? (
                          <>
                            {4 + i / 2}
                            <small>UK {s}</small>
                          </>
                        ) : (
                          s
                        )}
                      </label>
                    ))}
                  </div>
                </>
              )}
              <div className="row">
                <button disabled={!p.stock} className="cta">
                  Add to bag
                </button>
                <span onClick={(e) => e.preventDefault()}>{heart(p)}</span>
              </div>
              <div className="actions">
                {[
                  "Reserve this piece",
                  "Request invoice",
                  "Speak with concierge",
                  "Private consultation",
                ].map((x) => (
                  <button
                    type="button"
                    key={x}
                    onClick={() => go(x + " · " + p.name)}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </form>
          </div>
          <Trust />
          {p.id === "ring" && (
            <>
              <div className="wide story oval">
                {pic("campaign")}
                <div>
                  <small>THE KISS COLLECTION</small>
                  <h2>
                    An oval,
                    <br />
                    held in light.
                  </h2>
                  <p>
                    The band narrows as it meets the setting, drawing the eye to
                    the soft outline of the oval.
                  </p>
                </div>
              </div>
              <div className="reading">
                {pic("craft")}
                <div>
                  <h2>The finer details</h2>
                  <FAQ
                    data={[
                      [
                        "Specifications",
                        "Oval · " +
                          (sel.origin || "Lab-grown") +
                          " · " +
                          (sel.carat || "1.00 ct") +
                          " · " +
                          (sel.metal || "14K yellow gold"),
                      ],
                      [
                        "Delivery & returns",
                        "Ask our concierge about delivery and returns for your selection.",
                      ],
                      [
                        "Diamond certification",
                        "Request the independent grading report for your selected diamonds, and verify its details before purchase.",
                      ],
                    ]}
                  />
                  {button("Ask the concierge →", "Concierge")}
                </div>
              </div>
            </>
          )}
          <div className="wide process">
            <h2>You may also like</h2>
            {grid(list.filter((i) => i.active && i.id !== p.id).slice(0, 4))}
          </div>
          <Cats go={go} title="More from our collection" />
          {r && (
            <div className="wide faq">
              <h2>Ring questions</h2>
              <FAQ
                data={[
                  [
                    "How do I find my ring size?",
                    "Use the size selector to match UK letters to US sizes. For a precise fitting, speak with our concierge.",
                  ],
                  [
                    "Which metal options are available?",
                    "Choose white, yellow or rose gold in 14K or 18K.",
                  ],
                  [
                    "How do I care for my ring?",
                    "Store your ring separately and use a soft cloth for cleaning.",
                  ],
                ]}
              />
            </div>
          )}
        </>
      );
    }
    if (page === "Bag" || page === "Checkout")
      return (
        <>
          <h1>{page}</h1>
          <div className="pdp">
            <div>
              {bag.map((p, i) => (
                <section className="item" key={i}>
                  {photo(p.id)}
                  <div>
                    {p.name}
                    <p>
                      {p.metal} · {p.size} {p.origin} {p.carat}
                    </p>
                    <select
                      value={p.qty}
                      onChange={(e) =>
                        run(() =>
                          save(
                            bag.map((x, j) =>
                              i === j ? { ...x, qty: +e.target.value } : x,
                            ),
                          ),
                        )
                      }
                    >
                      {Array.from({ length: 10 }, (_, i) => (
                        <option key={i}>{i + 1}</option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        run(() => save(bag.filter((_, j) => j !== i)))
                      }
                    >
                      Remove
                    </button>
                  </div>
                  {money(p.qty * p.price)}
                </section>
              ))}
              {!bag.length && button("Explore jewellery →", "All jewellery")}
            </div>
            <section>
              Order summary<h2>{money(total(bag))}</h2>
              {!!bag.length &&
                (page === "Bag" || (!user && !preview) ? (
                  <button
                    className="cta"
                    onClick={() => {
                      back.current = "Checkout";
                      go(preview || user ? "Checkout" : "Login");
                    }}
                  >
                    {preview
                      ? "Preview checkout"
                      : user
                        ? "Proceed to checkout"
                        : "Sign in to check out"}{" "}
                    →
                  </button>
                ) : (
                  <form
                    onSubmit={form(async (f) => {
                      if (!delivery.name) {
                        F(f);
                        return;
                      }
                      token.current ??= crypto.randomUUID();
                      const id = await read(
                        db.rpc("checkout", {
                          token: token.current,
                          contact: delivery,
                          basket: bag,
                          payment,
                        }),
                      );
                      B([]);
                      F({});
                      token.current = null;
                      go("Orders");
                      await refresh();
                      if (payment === "Card") await pay(id);
                    })}
                  >
                    {!delivery.name && !preview ? (
                      <>
                        {field("name")}
                        {field("email", "email", user?.email)}
                        {field("address")}
                        <button className="cta">Review order →</button>
                      </>
                    ) : (
                      <>
                        <p>
                          {preview
                            ? "Delivery details · Preview only"
                            : delivery.name + " · " + delivery.address}
                        </p>
                        <button type="button" onClick={() => F({})}>
                          Edit delivery
                        </button>
                        <h3>Payment method</h3>
                        {["Bank transfer", "Concierge"].map((m) => (
                          <label key={m}>
                            <input
                              type="radio"
                              checked={payment === m}
                              onChange={() => M(m)}
                            />{" "}
                            {m}
                          </label>
                        ))}
                        <p>Test orders only. No real funds.</p>
                        <button className="cta">
                          {payment === "Card"
                            ? "Continue to Stripe test"
                            : "Place pending order"}
                        </button>
                      </>
                    )}
                  </form>
                ))}
            </section>
          </div>
        </>
      );
    if (
      ["Login", "Register"].includes(page) ||
      (!user && ["Account", "Orders"].includes(page)) ||
      (!user && erp)
    )
      return (
        <form
          className="compact"
          onSubmit={form(async (f) => {
            if (erp && !f.email.split('@').pop().includes('.')) f.email=f.email.trim().toLowerCase()+'.invalid';
            let d = await read(
              page === "Register"
                ? db.auth.signUp(f)
                : db.auth.signInWithPassword(f),
            );
            if (!d.session) {
              E("Check your email to confirm your account, then sign in.");
              return;
            }
            await load(d.user);
            go(erp ? "ERP" : back.current);
            back.current = "Account";
          })}
        >
          <h1>{erp?"Admin sign in":page === "Register" ? "Create account" : "Sign in"}</h1>
          {field("email", erp?"text":"email")}
          {field("password", "password")}
          <button className="cta">Continue →</button>
        </form>
      );
    if (page === "Account")
      return (
        <div className="compact">
          <h1>My account</h1>
          {user.email}
          <section>
            {button("My orders →", "Orders")}
            {button("Wishlist")}
            {staff && button("Super Admin →", "ERP")}
          </section>
          <button
            onClick={() =>
              run(async () => {
                await read(db.auth.signOut());
                location.replace("/");
                location.reload();
              })
            }
          >
            Sign out
          </button>
        </div>
      );
    if (page === "Orders")
      return (
        <>
          <h1>My orders</h1>
          {orders.length
            ? orders.filter((o) => o.owner_id === user.id).map(order)
            : "No orders yet"}
        </>
      );
    if (erp) {
      if (!staff) return <div className="compact"><h2>Staff access required</h2>{button("My account","Account")}</div>;
      let paid = orders.filter((o) =>
        ["Paid (test)", "Shipped", "Delivered"].includes(o.status),
      );
      return (
        <>
          <h1>Super Admin</h1>
          <nav>
            {["Overview", "Orders", "Products", "Customers", "Enquiries"].map(
              (s, i) => (
                <button key={s} onClick={() => go(i ? "ERP " + s : "ERP")}>
                  {s}
                </button>
              ),
            )}
          </nav>
          {page === "ERP" ? (
            <>
              <div className="grid">
                {[
                  ["Test sales", money(paid.reduce((s, o) => s + o.total, 0))],
                  ["Orders", orders.length],
                  [
                    "Pending payments",
                    orders.filter((o) => o.status === "Awaiting payment")
                      .length,
                  ],
                  ["Open enquiries", inbox.filter((i) => !i.done).length],
                ].map(([k, v]) => (
                  <section key={k}>
                    {k}
                    <h2>{v}</h2>
                  </section>
                ))}
              </div>
              <h2>Orders by payment method</h2>
              {["Bank transfer", "Concierge"].map((m) => (
                <p key={m}>
                  {m}　{orders.filter((o) => o.method === m).length}
                  <meter
                    max={orders.length || 1}
                    value={orders.filter((o) => o.method === m).length}
                  />
                </p>
              ))}
              <h2>Recent orders</h2>
              {orders.slice(0, 3).map(order)}
            </>
          ) : page === "ERP Orders" ? (
            orders.map(order)
          ) : page === "ERP Products" ? (
            list.map((p) => (
              <form
                className="item"
                key={p.id + p.price + p.stock + p.active}
                onSubmit={form(async (f) => {
                  await read(
                    db
                      .from("products")
                      .update({
                        price: +f.price,
                        stock: +f.stock,
                        active: !!f.active,
                      })
                      .eq("id", p.id)
                      .select()
                      .single(),
                  );
                  await refresh();
                })}
              >
                {photo(p.id)}
                {p.name}
                {field("price", "number", p.price)}
                {field("stock", "number", p.stock)}
                <label>
                  <input
                    name="active"
                    type="checkbox"
                    defaultChecked={p.active}
                  />
                  Visible
                </label>
                <button>Save</button>
              </form>
            ))
          ) : page === "ERP Customers" ? (
            [...new Set(orders.map((o) => o.customer.email))].map((e) => (
              <section key={e}>{e}</section>
            ))
          ) : (
            inbox.map((i) => (
              <section key={i.id}>
                {Object.values(i.details).join(" · ")}
                {i.done ? (
                  "　Resolved"
                ) : (
                  <button
                    onClick={() =>
                      run(async () => {
                        await read(
                          db
                            .from("enquiries")
                            .update({ done: true })
                            .eq("id", i.id),
                        );
                        await refresh();
                      })
                    }
                  >
                    Resolve
                  </button>
                )}
              </section>
            ))
          )}
        </>
      );
    }
    if (page === "Received")
      return <h2>Thank you. Your request has been received.</h2>;
    return (
      <form
        className="compact"
        onSubmit={form(async (f) => {
          await read(
            db.from("enquiries").insert({ details: { request: page, ...f } }),
          );
          go("Received");
        })}
      >
        <h2>{page}</h2>
        {field("name")}
        {field("email", "email", user?.email)}
        {page === "Custom jewellery" &&
          ["carat", "origin", "colour", "clarity"].map((x) => (
            <div key={x}>{field(x)}</div>
          ))}
        {field("message")}
        <button className="cta">Send request →</button>
      </form>
    );
  }
  return (
    <>
      <header className={menu ? "open" : ""}>
        <div className="mobile">
          <button onClick={() => show(!menu)}>{menu ? "Close" : "Menu"}</button>
          <button className="logo" onClick={() => go("Home")}>
            DETARA
          </button>
          {button("Bag (" + bag.reduce((s, i) => s + i.qty, 0) + ")", "Bag")}
          <button onClick={() => go("Search")}>⌕　Search jewellery</button>
          {button("Account", "Login")}
        </div>
        <div className="row">{nav}</div>
        <nav>
          {[
            cats[0],
            "KISS Collection",
            ...cats.slice(1),
            "Custom jewellery",
          ].map((x) => (
            <span key={x}>{button(x)}</span>
          ))}
        </nav>
      </header>
      {err && <aside role="alert">{err}</aside>}
      <main>
        <fieldset disabled={busy}>
          {screen()}
          {!preview && !user && ["Login", "Register"].includes(page) && (
            <center>
              {button(
                page === "Register"
                  ? "Already registered? Sign in"
                  : "Create account",
                page === "Register" ? "Login" : "Register",
              )}
            </center>
          )}
        </fieldset>
      </main>
      <Bottom go={go} />
    </>
  );
}
