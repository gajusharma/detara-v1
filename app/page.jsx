"use client";
import { Home, Cats, Trust, FAQ, Bottom, catalog } from "./store";
import { productCardDetails } from "./product-card-details.mjs";
import {
  BagScreen,
  BagDrawer,
  WishlistScreen,
  Skeleton,
  BespokeLanding,
  BespokeBrief,
  ConciergeModal,
  Received,
} from "./customer";
const preview = process.env.NEXT_PUBLIC_PREVIEW === "yes";
const productImage = (p) =>
  p?.erp_listing
    ? p.erp_listing.images?.[0]
    : p?.image ||
      (typeof p === "string"
        ? "/updated/" + p + ".webp"
        : "/updated/" + p.id + ".webp");
const photo = (p, alt = "") =>
  productImage(p) ? (
    <img src={productImage(p)} alt={alt} />
  ) : (
    <div className="product-no-image">Image not available</div>
  );
const variantFor = (p, f) =>
  p.erp_listing?.variants?.find(
    (v) =>
      v.metal === (f.metal || p.erp_listing.metals[0]) &&
      v.origin === (f.origin || p.erp_listing.origin[0] || "") &&
      v.carat === (f.carat || p.erp_listing.carats[0] || "") &&
      v.size ===
        (f.size ||
          (p.category === "Rings" || p.category === "Bracelets"
            ? ""
            : "One size")),
  );

import { useState as state, useEffect, useRef } from "react";
import { AuthScreen, AccountScreen } from "./account";
import { CheckoutScreen, CheckoutHeader, CheckoutFooter } from "./checkout";
import { createClient } from "@supabase/supabase-js";
import {
  authRedirect,
  readAuthCallback,
  callbackScreen,
} from "./auth-flow.mjs";
// Capture callback parameters before Supabase consumes or clears the URL.
const initialAuthCallback =
  typeof window !== "undefined" ? readAuthCallback(window.location.href) : null;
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
  const [announcement, setAnnouncement] = state("");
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
  const [drawer, setDrawer] = state(false),
    [service, setService] = state(null),
    [briefStep, setBriefStep] = state(0),
    [brief, setBrief] = state({}),
    [receipt, setReceipt] = state(null);
  const [authNotice, setAuthNotice] = state(""),
    [verificationEmail, setVerificationEmail] = state(""),
    [checkoutStep, setCheckoutStep] = state(0),
    [placed, setPlaced] = state(null);
  const guest = useRef({ bag: [], hearts: [] }),
    editIndex = useRef(null);
  const token = useRef(null),
    back = useRef("Account");
  const product = list.find((p) => p.id === page),
    erp = false;
  const [menu, show] = state(false),
    [filter, filterBy] = state(""),
    [recent, remember] = state([]),
    [sel, choose] = state({});
  function go(x) {
    if (x.startsWith("ERP")) {
      location.assign("/admin");
      return;
    }
    if (
      [
        "Concierge",
        "Speak with concierge",
        "Private consultation",
        "Reserve this piece",
        "Request invoice",
      ].includes(x)
    ) {
      setDrawer(false);
      setService({ kind: x });
      E("");
      return;
    }
    setDrawer(false);
    setService(null);
    setAuthNotice("");
    editIndex.current = null;
    show(false);
    filterBy("");
    choose({});
    if (list.some((i) => i.id === x))
      remember((old) => [x, ...old.filter((i) => i !== x)].slice(0, 4));
    // Clear callback query parameters when navigating to an ordinary screen.
    const nextUrl = new URL(location.href);
    if (nextUrl.searchParams.has("auth")) {
      nextUrl.searchParams.delete("auth");
      nextUrl.hash = encodeURIComponent(x);
      history.replaceState(null, "", nextUrl);
    } else location.hash = encodeURIComponent(x);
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
        ...(!p.erp_listing && catalog.some((c) => c.id === p.id)
          ? { image: "/updated/" + p.id + ".webp" }
          : {}),
        ...(p.erp_listing
          ? {
              description: p.erp_listing.description,
              metal: p.erp_listing.metals?.[0],
            }
          : {}),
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
    db.rpc("live_announcement").then(({ data }) => setAnnouncement(data || ""));
    U(u);
    let a = false;
    if (u) {
      a = await read(db.rpc("is_staff"));
      A(a);
      const saved = await read(db.from("saved").select().maybeSingle());
      const items = [...(saved?.bag || []), ...guest.current.bag],
        likes = [
          ...new Set([...(saved?.hearts || []), ...guest.current.hearts]),
        ];
      if (guest.current.bag.length || guest.current.hearts.length || !saved)
        await save(items, likes, u);
      else {
        B(items);
        H(likes);
      }
      guest.current = { bag: [], hearts: [] };
      localStorage.removeItem("detara_guest_v1");
    } else {
      B(guest.current.bag);
      H(guest.current.hearts);
      O([]);
      A(false);
    }
    await refresh(u, a);
    R(true);
  }
  useEffect(() => {
    const route = () => {
      // Supabase callback fragments are not storefront route names.
      if (readAuthCallback(location.href)) return;
      let path;
      try {
        path = decodeURIComponent(location.hash.slice(1));
      } catch {
        path = "";
      }
      if (/^erp( |$)/i.test(path)) {
        location.replace(
          "/admin" +
            (path.length > 4 ? "#" + encodeURIComponent(path.slice(4)) : ""),
        );
        return;
      }
      P(path || "Home");
      window.scrollTo(0, 0);
    };
    try {
      const g = JSON.parse(localStorage.getItem("detara_guest_v1") || "null");
      if (g && Array.isArray(g.bag) && Array.isArray(g.hearts))
        guest.current = g;
    } catch {}
    B(guest.current.bag);
    H(guest.current.hearts);
    const callback = initialAuthCallback || readAuthCallback(location.href);
    if (!callback) route();
    window.addEventListener("hashchange", route);
    if (preview) {
      L(catalog.map((p) => ({ ...p, image: "/updated/" + p.id + ".webp" })));
      R(true);
    } else {
      run(async () => {
        const session = await db.auth.getSession();
        if (callback) {
          const outcome = callbackScreen(
            callback,
            session.error ? null : session.data.session,
          );
          // Auth SDK has finished reading the tokens. Never retain them in the URL.
          history.replaceState(
            null,
            "",
            location.pathname + "#" + encodeURIComponent(outcome.page),
          );
          P(outcome.page);
          setAuthNotice(outcome.notice);
        } else if (session.error) throw session.error;
        await load(session.data.session?.user);
      });
    }
    return () => window.removeEventListener("hashchange", route);
  }, []);
  useEffect(() => {
    if (
      !user ||
      !(
        erp ||
        page === "Orders" ||
        page.startsWith("Order:") ||
        page.startsWith("Journey:")
      )
    )
      return;
    let timer = setInterval(() => refresh().catch((e) => E(e.message)), 8000);
    return () => clearInterval(timer);
  }, [page, user, staff]);
  async function save(b, h = hearts, u = user) {
    if (u)
      await read(
        db.from("saved").upsert({ owner_id: u.id, bag: b, hearts: h }),
      );
    if (!u) {
      guest.current = { bag: b, hearts: h };
      localStorage.setItem("detara_guest_v1", JSON.stringify(guest.current));
    }
    B(b);
    H(h);
    token.current = null;
  }
  const checkout = () => {
    back.current = "Checkout";
    setCheckoutStep(0);
    setPlaced(null);
    go("Checkout");
  };
  const bagActions = {
    update: (i, q) =>
      run(() => save(bag.map((x, j) => (i === j ? { ...x, qty: q } : x)))),
    remove: (i) => run(() => save(bag.filter((_, j) => i !== j))),
    edit: (i) => {
      if (!list.some((p) => p.id === bag[i].id && p.active)) {
        E("This piece is no longer available.");
        return;
      }
      go(bag[i].id);
      editIndex.current = i;
      choose(bag[i]);
    },
    saveLater: (i) =>
      run(() =>
        save(
          bag.filter((_, j) => i !== j),
          [...new Set([...hearts, bag[i].id])],
        ),
      ),
  };
  const sendEnquiry = async (details, bespoke = false) => {
    if (preview) throw Error("Preview only. Submissions are disabled.");
    const reference = crypto.randomUUID().slice(0, 8).toUpperCase();
    await read(
      db.from("enquiries").insert({ details: { ...details, reference } }),
    );
    setReceipt({ reference, bespoke });
    setService(null);
    go("Received");
  };
  const accountRoute =
    page === "Account" ||
    page === "Orders" ||
    page === "Profile" ||
    page === "Security" ||
    page === "Privacy" ||
    /^(Order|Journey|Support):/.test(page);
  const authPages = [
    "Login",
    "Register",
    "Forgot password",
    "Reset password",
    "Verify email",
    "Email confirmed",
  ];
  const isAuthPage = authPages.includes(page) || (!user && accountRoute);
  const isAccountPage = !!user && accountRoute && ready;
  const signInForCheckout = () => {
    back.current = "Checkout";
    go("Login");
  };
  const signOut = () =>
    run(async () => {
      if (preview) throw Error("Preview only");
      await read(db.auth.signOut());
      U(null);
      B([]);
      H([]);
      O([]);
      go("Home");
    });
  const authSubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => {
      if (preview) throw Error("Preview only. Authentication is disabled.");
      if (page === "Forgot password") {
        await read(
          db.auth.resetPasswordForEmail(f.email, {
            redirectTo: authRedirect(location.origin, "reset"),
          }),
        );
        setAuthNotice(
          "If an account exists, a password reset link will be sent to your email address.",
        );
        return;
      }
      if (page === "Verify email") {
        await read(
          db.auth.resend({
            type: "signup",
            email: f.email,
            options: {
              emailRedirectTo: authRedirect(location.origin, "confirm"),
            },
          }),
        );
        setVerificationEmail(f.email);
        setAuthNotice(
          "If this address has an unverified account, a new confirmation email has been requested. Check your inbox and spam folder.",
        );
        return;
      }
      if (page === "Reset password") {
        if (f.password !== f.confirm) throw Error("Passwords don't match.");
        if (!user)
          throw Error("Open a valid password reset link from your email.");
        await read(db.auth.updateUser({ password: f.password }));
        history.replaceState(null, "", location.pathname);
        go("Account");
        setAuthNotice("Password updated.");
        return;
      }
      if (page === "Register" && f.password !== f.confirm)
        throw Error("Passwords don't match.");
      let d;
      try {
        d = await read(
          page === "Register"
            ? db.auth.signUp({
                email: f.email,
                password: f.password,
                options: {
                  data: {
                    first_name: f.first_name,
                    last_name: f.last_name,
                    full_name: f.first_name + " " + f.last_name,
                  },
                  emailRedirectTo: authRedirect(location.origin, "confirm"),
                },
              })
            : db.auth.signInWithPassword({
                email: f.email,
                password: f.password,
              }),
        );
      } catch (error) {
        if (page !== "Register" && error.code === "email_not_confirmed") {
          setVerificationEmail(f.email);
          go("Verify email");
          setAuthNotice(
            "Please verify your email before signing in. You can request another confirmation email below.",
          );
          return;
        }
        throw error;
      }
      if (!d.session) {
        setVerificationEmail(f.email);
        go("Verify email");
        setAuthNotice(
          "Your request was received. Check your inbox and spam folder for a confirmation email, then follow the link to verify your account.",
        );
        return;
      }
      await load(d.user);
      go(accountRoute ? page : back.current || "Account");
      back.current = "Account";
    });
  };
  const oauth = (provider) =>
    run(async () => {
      if (preview) throw Error("Preview only. Authentication is disabled.");
      await read(
        db.auth.signInWithOAuth({
          provider,
          options: { redirectTo: authRedirect(location.origin, "account") },
        }),
      );
    });
  const updateProfile = (data, after) =>
    run(async () => {
      const d = await read(db.auth.updateUser({ data }));
      U(d.user);
      after?.();
      setAuthNotice("Your changes have been saved.");
    });
  const updatePassword = (f) =>
    run(async () => {
      if (f.password !== f.confirm) throw Error("Passwords don't match.");
      await read(
        db.auth.signInWithPassword({ email: user.email, password: f.current }),
      );
      await read(db.auth.updateUser({ password: f.password }));
      setAuthNotice("Your password has been updated.");
    });
  const accountRequest = (data, after) =>
    run(async () => {
      await sendEnquiry(
        {
          ...data,
          name: user.user_metadata?.full_name || user.email,
          email: user.email,
        },
        false,
      );
      after?.();
    });
  const placeOrder = () =>
    run(async () => {
      if (preview) throw Error("Preview only. Orders are disabled.");
      if (!user) throw Error("Sign in to place your order.");
      if (payment === "Card") throw Error("Card payment is not enabled.");
      token.current ??= crypto.randomUUID();
      const id = await read(
        db.rpc("checkout", {
          token: token.current,
          contact: delivery,
          basket: bag,
          payment,
        }),
      );
      setPlaced({ id, method: payment, total: total(bag) });
      B([]);
      token.current = null;
      setCheckoutStep(2);
      F({});
      await refresh();
      window.scrollTo(0, 0);
    });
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
            {photo(p, p.name)}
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
            <span className="product-card-title">{p.name}</span>
            <small className="product-card-meta">
              {productCardDetails(p.erp_listing ? p : spec)}
            </small>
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
        {o.status !== "Cancelled" && o.milestone && (
          <p>
            {o.milestone} {o.tracking}
          </p>
        )}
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
        <button
          type="button"
          onClick={() => {
            setDrawer(true);
            E("");
          }}
        >
          Bag ({bag.reduce((s, i) => s + i.qty, 0)})
        </button>
      </div>
    </>
  );
  function screen() {
    if (!ready)
      return err ? (
        <div className="cu-empty">
          <h2>Store connection unavailable</h2>
          <button
            onClick={() =>
              run(async () =>
                load((await db.auth.getSession()).data.session?.user),
              )
            }
          >
            Try again →
          </button>
        </div>
      ) : (
        <Skeleton page={page} />
      );
    if (page === "Bag")
      return (
        <BagScreen bag={bag} go={go} checkout={checkout} {...bagActions} />
      );
    if (page === "Wishlist")
      return (
        <WishlistScreen
          list={list}
          hearts={hearts}
          user={user}
          go={go}
          remove={(id) =>
            run(() =>
              save(
                bag,
                hearts.filter((h) => h !== id),
              ),
            )
          }
        />
      );
    if (page === "Custom jewellery")
      return (
        <BespokeLanding
          go={go}
          start={() => {
            setBriefStep(0);
            setBrief({});
            go("Bespoke brief");
          }}
        />
      );
    if (page === "Bespoke brief")
      return (
        <BespokeBrief
          go={go}
          step={briefStep}
          data={brief}
          setData={setBrief}
          setStep={setBriefStep}
          user={user}
          submit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            run(() =>
              sendEnquiry(
                {
                  ...brief,
                  ...f,
                  type: "Bespoke request",
                  request: "Custom jewellery",
                },
                true,
              ),
            );
          }}
        />
      );
    if (page === "Received")
      return (
        <Received
          go={go}
          reference={receipt?.reference}
          bespoke={receipt?.bespoke}
        />
      );
    if (page === "Home")
      return (
        <>
          {announcement && (
            <div
              style={{
                padding: 12,
                textAlign: "center",
                background: "#26231f",
                color: "white",
              }}
            >
              {announcement}
            </div>
          )}
          <Home go={go} list={list} grid={grid} recent={recent} />
        </>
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
      if (ears || all) {
        const remaining = items;
        items = (
          ears
            ? "kiss_drop lune nora halo elan astrid alba stud"
            : "ring kiss_drop pendant cuff stud eternity dome tennis fleur signet chain elan"
        )
          .split(" ")
          .map((id) => items.find((p) => p.id === id))
          .filter(Boolean);
        items = [
          ...items,
          ...remaining.filter((p) => !items.some((x) => x.id === p.id)),
        ];
      }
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
      if (p.erp_listing && sizes) sizes = p.erp_listing.sizes;
      const selected = variantFor(p, sel);
      return (
        <>
          <p>
            Home　 /　 {button(p.category)}　 /　 {p.name}
          </p>
          <div className="pdp detail" key={p.id}>
            <div className="gallery">
              {p.erp_listing ? (
                <>
                  {p.erp_listing.images?.length
                    ? p.erp_listing.images.map((src, i) => (
                        <img key={i} src={src} alt={p.name + " · " + (i + 1)} />
                      ))
                    : photo(p, p.name)}
                  {p.erp_listing.videos?.map((v, i) => (
                    <video
                      key={"video" + i}
                      src={v.src}
                      controls
                      preload="metadata"
                    />
                  ))}
                </>
              ) : (
                <>
                  {photo(p, p.name)}
                  <div className="zoom">{photo(p)}</div>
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
                </>
              )}
              {(!p.erp_listing || p.erp_listing.metals?.length > 0) && (
                <p>
                  Shown in{" "}
                  {sel.metal || p.erp_listing?.metals?.[0] || "14K yellow gold"}
                </p>
              )}
              {productImage(p) && (
                <a href={productImage(p)} target="_blank" rel="noreferrer">
                  View full gallery ↗
                </a>
              )}
            </div>
            <form
              onChange={(e) =>
                choose(Object.fromEntries(new FormData(e.currentTarget)))
              }
              onSubmit={form(async (f) => {
                const item = {
                  ...f,
                  id: p.id,
                  name: p.name,
                  price: p.erp_listing
                    ? variantFor(p, f)?.price ||
                      (() => {
                        throw Error("Choose an available configuration");
                      })()
                    : p.price,
                  image: productImage(p),
                  shape: p.erp_listing?.shape || p.shape,
                  qty:
                    editIndex.current !== null
                      ? bag[editIndex.current]?.qty || 1
                      : 1,
                  size: f.size || "One size",
                };
                await save(
                  editIndex.current !== null
                    ? bag.map((x, j) => (j === editIndex.current ? item : x))
                    : [...bag, item],
                );
                editIndex.current = null;
                setDrawer(true);
              })}
            >
              <div className="overview">
                <small>
                  {p.erp_listing?.collection || "DETARA"}　 /　{" "}
                  {p.category.toUpperCase()}
                </small>
                <h1>{p.name}</h1>
                {p.id === "ring" && (
                  <p>
                    An oval diamond sits above a slim gold band, with four fine
                    claws framing the stone.
                  </p>
                )}
                <div className="row">
                  <h2>{money(selected?.price || p.price)}</h2>
                  {p.stock ? "● In stock" : "Sold out"}
                </div>
                <p>{p.description}</p>
              </div>
              {(p.erp_listing
                ? !!p.erp_listing.carats?.length
                : r && p.id !== "dome") && (
                <>
                  {[
                    [
                      "origin",
                      "Diamond origin",
                      p.erp_listing?.origin || ["Natural", "Lab-grown"],
                    ],
                    [
                      "carat",
                      "Centre diamond carat",
                      p.erp_listing?.carats || [
                        "0.25 ct",
                        "0.50 ct",
                        "0.70 ct",
                        "1.00 ct",
                        "1.50 ct",
                        "2.00 ct",
                      ],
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
                                sel[key]
                                  ? sel[key] === v
                                  : p.erp_listing
                                    ? j === 0
                                    : key === "carat"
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
                {(
                  p.erp_listing?.metals || [
                    "14K white gold",
                    "14K yellow gold",
                    "14K rose gold",
                    "18K white gold",
                    "18K yellow gold",
                    "18K rose gold",
                  ]
                ).map((m, i) => (
                  <label key={m}>
                    <input
                      type="radio"
                      name="metal"
                      defaultChecked={
                        sel.metal
                          ? sel.metal === m
                          : p.erp_listing
                            ? i === 0
                            : i === 1
                      }
                      value={m}
                    />
                    {m}
                  </label>
                ))}
              </div>
              {sizes && (
                <>
                  {r ? "Ring size * · US / UK" : "Bracelet length"}
                  <div className="choices sizes">
                    {sizes.map((s, i) => (
                      <label key={s}>
                        <input
                          required
                          type="radio"
                          name="size"
                          value={s}
                          defaultChecked={sel.size === s}
                        />
                        {r ? (
                          <>
                            {4 + [..."HIJKLMNOPQRST"].indexOf(s) / 2}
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
                    onClick={() => {
                      const f = Object.fromEntries(
                        new FormData(
                          document.querySelector(".pdp.detail form"),
                        ),
                      );
                      setService({
                        kind: x,
                        product: {
                          ...p,
                          ...f,
                          price: variantFor(p, f)?.price || p.price,
                          shape: p.erp_listing?.shape || p.shape,
                        },
                      });
                      E("");
                    }}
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
          {p.erp_listing && (
            <div className="wide faq">
              <h2>The finer details</h2>
              <FAQ
                data={[
                  [
                    "Specifications",
                    [
                      p.erp_listing.fullDescription,
                      p.erp_listing.shape,
                      p.erp_listing.qualityColour,
                      p.erp_listing.clarity,
                      p.erp_listing.cut,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  ],
                  [
                    "Delivery & returns",
                    [
                      p.erp_listing.deliveryDays
                        ? "Estimated delivery: " +
                          p.erp_listing.deliveryDays +
                          " days"
                        : "",
                      p.erp_listing.returnsNote,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  ],
                  [
                    "Warranty & certificate",
                    [p.erp_listing.warranty, p.erp_listing.certificate]
                      .filter(Boolean)
                      .join(" · "),
                  ],
                ].filter(([, v]) => v)}
              />
            </div>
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
    if (page === "Checkout")
      return (
        <CheckoutScreen
          bag={bag}
          user={user}
          go={go}
          delivery={delivery}
          setDelivery={F}
          payment={payment}
          setPayment={M}
          submit={placeOrder}
          busy={busy}
          signin={signInForCheckout}
          step={checkoutStep}
          setStep={setCheckoutStep}
          placed={placed}
        />
      );
    if (isAuthPage)
      return (
        <AuthScreen
          page={
            page === "Email confirmed" && !user?.email_confirmed_at
              ? "Verify email"
              : authPages.includes(page)
                ? page
                : "Login"
          }
          go={go}
          submit={authSubmit}
          oauth={oauth}
          notice={authNotice}
          email={verificationEmail}
          error={err}
          busy={busy}
          key={page}
        />
      );
    if (user && accountRoute)
      return (
        <AccountScreen
          key={page}
          page={page}
          user={user}
          orders={orders}
          list={list}
          go={go}
          signout={signOut}
          updateProfile={updateProfile}
          updatePassword={updatePassword}
          request={accountRequest}
          busy={busy}
          notice={authNotice}
        />
      );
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
      {page === "Checkout" ? (
        <CheckoutHeader go={go} step={checkoutStep} />
      ) : (
        <header className={"site-header" + (menu ? " open" : "")}>
          <div className="mobile">
            <button onClick={() => show(!menu)}>
              {menu ? "Close" : "Menu"}
            </button>
            <button className="logo" onClick={() => go("Home")}>
              DETARA
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawer(true);
                E("");
              }}
            >
              Bag ({bag.reduce((s, i) => s + i.qty, 0)})
            </button>
            <button onClick={() => go("Search")}>⌕　Search jewellery</button>
            {button("Account", user ? "Account" : "Login")}
            <button
              className="cu-mobile-wish"
              aria-label="Wishlist"
              onClick={() => go("Wishlist")}
            >
              <img src="/updated/ui/heart.svg" alt="" />
            </button>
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
      )}
      {err && !service && !isAuthPage && <aside role="alert">{err}</aside>}
      <main
        className={
          isAuthPage ? "cu-auth-main" : isAccountPage ? "cu-account-page" : ""
        }
      >
        <fieldset disabled={busy}>{screen()}</fieldset>
      </main>
      {page === "Checkout" ? (
        <CheckoutFooter go={go} />
      ) : isAuthPage || isAccountPage ? null : (
        <Bottom
          go={go}
          compact={
            [
              "Bag",
              "Wishlist",
              "Custom jewellery",
              "Bespoke brief",
              "Received",
              "Login",
              "Register",
              "Forgot password",
              "Reset password",
            ].includes(page) || accountRoute
          }
        />
      )}
      {drawer && (
        <BagDrawer
          bag={bag}
          go={go}
          close={() => setDrawer(false)}
          checkout={checkout}
          {...bagActions}
        />
      )}
      {service && (
        <ConciergeModal
          service={service}
          user={user}
          close={() => {
            setService(null);
            E("");
          }}
          busy={busy}
          error={err}
          submit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            const p = service.product;
            run(() =>
              sendEnquiry({
                ...f,
                type: service.kind,
                request: service.kind,
                ...(p
                  ? {
                      product_id: p.id,
                      product_name: p.name,
                      metal: p.metal,
                      origin: p.origin,
                      carat: p.carat,
                      size: p.size,
                      price: p.price,
                    }
                  : {}),
              }),
            );
          }}
        />
      )}
    </>
  );
}
