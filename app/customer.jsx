"use client";
import { useEffect, useState, useRef } from "react";
import { Trust, FAQ } from "./store";
import { productCardDetails } from "./product-card-details.mjs";
export const gbp = (n) => "£" + Number(n || 0).toLocaleString("en-GB");
export const count = (b) => b.reduce((n, p) => n + p.qty, 0);
export const subtotal = (b) => b.reduce((n, p) => n + p.qty * p.price, 0);
export function Photo({ p }) {
  const src = p?.erp_listing ? p.erp_listing.images?.[0] : p?.image;
  return src ? (
    <img src={src} alt={p.name || "Jewellery"} />
  ) : (
    <div className="cu-noimage">Image not available</div>
  );
}
export function Crumb({ go, children }) {
  return (
    <div className="crumb">
      <button onClick={() => go("Home")}>Home</button> / {children}
    </div>
  );
}
export function Action({ children, onClick, primary = false, ...props }) {
  return (
    <button
      type="button"
      className={"cu-action " + (primary ? "cu-primary" : "")}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}
export function Field({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
  value,
  onChange,
  ...props
}) {
  return (
    <label className="cu-field">
      {label}
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        {...(onChange
          ? { value: value ?? "", onChange: (e) => onChange(e.target.value) }
          : { defaultValue: value })}
        {...props}
      />
    </label>
  );
}
export function Select({
  label,
  name,
  options,
  value,
  onChange,
  required = false,
}) {
  return (
    <label className="cu-field">
      {label}
      <select
        name={name}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      >
        <option value="">Select an option</option>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
export function Options({
  label,
  options,
  value,
  onChange,
  required = false,
  name,
}) {
  return (
    <div className="cu-option-field">
      <div>{label}</div>
      <div className="cu-options" style={{ "--n": options.length }}>
        {options.map((x) => (
          <label key={x} className={value === x ? "chosen" : ""}>
            <input
              type="radio"
              name={name || label}
              value={x}
              checked={value === x}
              required={required}
              onChange={() => onChange(x)}
            />
            {x}
          </label>
        ))}
      </div>
    </div>
  );
}
export function Overlay({ children, close, kind = "modal", label }) {
  const ref = useRef(null);
  useEffect(() => {
    const old = document.body.style.overflow,
      prior = document.activeElement;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        let items = ref.current?.querySelectorAll(
          "button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]",
        );
        if (!items?.length) return;
        if (e.shiftKey && document.activeElement === items[0]) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === items[items.length - 1]
        ) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", key);
      prior?.focus();
    };
  }, []);
  return (
    <div
      className={"cu-overlay " + kind}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="cu-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        ref={ref}
      >
        {children}
      </div>
    </div>
  );
}
function Meta({ p }) {
  return (
    <>
      <p>{[p.carat, p.origin, p.shape].filter(Boolean).join(" · ")}</p>
      <p>
        {[p.metal, p.size !== "One size" ? p.size : ""]
          .filter(Boolean)
          .join(" · ")}
      </p>
    </>
  );
}
function LineItem({ p, i, update, remove, edit, saveLater, drawer = false }) {
  return (
    <div className="cu-line">
      <button className="cu-line-img" onClick={() => edit(i)}>
        <Photo p={p} />
      </button>
      <div className="cu-line-body">
        <button className="cu-item-title" onClick={() => edit(i)}>
          {p.name}
        </button>
        <Meta p={p} />
        <div className="cu-line-controls">
          <div className="cu-stepper">
            <button
              aria-label="Decrease quantity"
              disabled={p.qty <= 1}
              onClick={() => update(i, p.qty - 1)}
            >
              −
            </button>
            <span>{p.qty}</span>
            <button
              aria-label="Increase quantity"
              disabled={p.qty >= 10}
              onClick={() => update(i, p.qty + 1)}
            >
              +
            </button>
          </div>
          <button className="cu-muted" onClick={() => remove(i)}>
            Remove
          </button>
        </div>
        {!drawer && (
          <div className="cu-item-links">
            <button onClick={() => edit(i)}>Edit selection</button> ·{" "}
            <button onClick={() => saveLater(i)}>Save for later</button>
          </div>
        )}
      </div>
      <div className="cu-item-price">
        {gbp(p.price * p.qty)}
        {!drawer && <small>{gbp(p.price)} per item</small>}
      </div>
    </div>
  );
}
export function BagDrawer({ bag, go, close, checkout, ...actions }) {
  return (
    <Overlay close={close} kind="drawer" label="Your bag">
      <div className="cu-drawer-heading">
        <h2>Your bag ({count(bag)})</h2>
        <button aria-label="Close bag" onClick={close}>
          ×
        </button>
      </div>
      <div className="cu-drawer-items">
        {bag.length ? (
          bag.map((p, i) => (
            <LineItem key={i} p={p} i={i} drawer {...actions} />
          ))
        ) : (
          <div className="cu-empty">
            <h3>Your bag is empty</h3>
            <p>Find a piece to make your own.</p>
            <Action onClick={() => go("All jewellery")}>
              Explore jewellery →
            </Action>
          </div>
        )}
      </div>
      <div className="cu-drawer-summary">
        <div className="cu-between">
          <b>Subtotal</b>
          <b>{gbp(subtotal(bag))}</b>
        </div>
        <p>
          Delivery charges are confirmed at checkout. Payments are processed in
          GBP.
        </p>
        <Action primary disabled={!bag.length} onClick={checkout}>
          Proceed to checkout →
        </Action>
        <Action onClick={() => go("Bag")}>View shopping bag</Action>
        <button onClick={close}>Continue shopping →</button>
        <small>Secure checkout · Insured delivery</small>
      </div>
    </Overlay>
  );
}
export function BagScreen({ bag, go, checkout, ...actions }) {
  const [promo, showPromo] = useState(false);
  return (
    <div className="cu-screen">
      <Crumb go={go}>Shopping bag</Crumb>
      <div className="cu-pagehead">
        <div>
          <h1>Your shopping bag</h1>
          <p>{count(bag)} pieces selected</p>
        </div>
        <button onClick={() => go("All jewellery")}>Continue shopping →</button>
      </div>
      <div className="cu-bag-grid">
        <div>
          <div className="cu-bag-tablehead">
            <span>YOUR SELECTION</span>
            <span>ITEM TOTAL</span>
          </div>
          {bag.length ? (
            bag.map((p, i) => <LineItem key={i} p={p} i={i} {...actions} />)
          ) : (
            <div className="cu-empty">
              <h3>Your shopping bag is empty.</h3>
              <p>Explore the collection or return to your saved pieces.</p>
              <Action primary onClick={() => go("All jewellery")}>
                Explore jewellery →
              </Action>
              <Action onClick={() => go("Wishlist")}>View wishlist</Action>
            </div>
          )}
        </div>
        <div className="cu-summary">
          <h3>Order summary</h3>
          <div className="cu-between">
            <span>Subtotal ({count(bag)} items)</span>
            <span>{gbp(subtotal(bag))}</span>
          </div>
          <div className="cu-between">
            <span>Delivery</span>
            <span>At checkout</span>
          </div>
          <Action onClick={() => showPromo(!promo)}>
            Add a promo or reward code {promo ? "−" : "+"}
          </Action>
          {promo && (
            <p role="status">
              Promo redemption is not available in this checkout yet.
            </p>
          )}
          <div className="cu-total cu-between">
            <b>Estimated total (GBP)</b>
            <b>{gbp(subtotal(bag))}</b>
          </div>
          <p>
            Your final total and delivery options will be confirmed during
            checkout.
          </p>
          <Action primary disabled={!bag.length} onClick={checkout}>
            Proceed to checkout →
          </Action>
          <small>Secure payment · Insured delivery</small>
        </div>
      </div>
      <Band
        title="A personal touch"
        text="For bespoke requests or assistance with your order, our concierge is here to help."
        action="Speak with concierge ↗"
        onClick={() => go("Concierge")}
      />
      <Trust />
    </div>
  );
}
function Band({ title, text, action, onClick }) {
  return (
    <div className="cu-band">
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <Action onClick={onClick}>{action}</Action>
    </div>
  );
}
export function WishlistScreen({ list, hearts, user, go, remove }) {
  const [sort, setSort] = useState("Recently saved");
  let products = [...hearts]
    .reverse()
    .map((id) => list.find((p) => p.id === id && p.active))
    .filter(Boolean);
  if (sort !== "Recently saved")
    products.sort(
      (a, b) => (a.price - b.price) * (sort === "Lowest price" ? 1 : -1),
    );
  return (
    <div className="cu-screen">
      <Crumb go={go}>Wishlist</Crumb>
      <div className="cu-pagehead">
        <h1>Your wishlist</h1>
        <button onClick={() => go("All jewellery")}>Continue shopping →</button>
      </div>
      <div className="cu-wish-tools">
        <b>{products.length} saved pieces</b>
        {!user && (
          <button onClick={() => go("Login")}>
            Saved on this device. Sign in to sync your wishlist across devices.
            →
          </button>
        )}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort wishlist"
        >
          {["Recently saved", "Lowest price", "Highest price"].map((x) => (
            <option key={x} value={x}>
              Sort by: {x}
            </option>
          ))}
        </select>
      </div>
      {products.length ? (
        <div className="cu-wish-grid">
          {products.map((p) => (
            <article key={p.id}>
              <div className="cu-wish-img">
                <button onClick={() => go(p.id)}>
                  <Photo p={p} />
                </button>
                <button
                  className="cu-wish-heart"
                  aria-label={"Remove " + p.name + " from wishlist"}
                  onClick={() => remove(p.id)}
                >
                  <img src="/updated/ui/heart-saved.svg" alt="" />
                </button>
              </div>
              <div className="cu-swatches">
                {["white", "yellow", "rose", "platinum"].map((m) => (
                  <i
                    className={
                      m +
                      " " +
                      (p.metal?.toLowerCase().includes(m) ? "active" : "")
                    }
                    key={m}
                  />
                ))}
                <small>{p.metal}</small>
              </div>
              <button className="product-card-title" onClick={() => go(p.id)}>
                {p.name}
              </button>
              <p className="product-card-meta">{productCardDetails(p)}</p>
              <strong>{gbp(p.price)}</strong>
              <Action onClick={() => go(p.id)}>Choose options →</Action>
              <button className="cu-remove-wish" onClick={() => remove(p.id)}>
                Remove from wishlist
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="cu-empty">
          <h3>No saved pieces yet.</h3>
          <p>Use the heart on a piece you love to save it here.</p>
          <Action onClick={() => go("All jewellery")}>
            Discover jewellery →
          </Action>
        </div>
      )}
      <Band
        title="Find the piece that feels right"
        text="Compare your favourites with the help of our concierge, or arrange a private consultation."
        action="Private consultation →"
        onClick={() => go("Private consultation")}
      />
      <Trust />
    </div>
  );
}
export function Skeleton({ page }) {
  const product = ![
    "Home",
    "All jewellery",
    "Rings",
    "Earrings",
    "Necklaces",
    "Bracelets",
    "Search",
    "KISS Collection",
    "Wishlist",
  ].includes(page);
  return (
    <div className="cu-loading" role="status" aria-label="Loading content">
      <div className="cu-skel cu-skel-title" />
      {product ? (
        <div className="cu-skel-split">
          <div className="cu-skel cu-skel-image" />
          <div>
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="cu-skel cu-skel-line" />
            ))}
          </div>
        </div>
      ) : (
        <div className="cu-skel-grid">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i}>
              <div className="cu-skel cu-skel-image" />
              <div className="cu-skel cu-skel-line" />
              <div className="cu-skel cu-skel-short" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const stages = [
  "Design preferences",
  "Budget & inspiration",
  "Contact & review",
];
export function BespokeLanding({ go, start }) {
  return (
    <div className="cu-screen cu-atelier">
      <Crumb go={go}>Custom jewellery</Crumb>
      <div className="wide cu-atelier-hero">
        <div>
          <small>THE BESPOKE ATELIER</small>
          <h1>
            Made for you.
            <br />
            Made to mean more.
          </h1>
          <p>
            A piece that begins with your story. Work with our atelier to choose
            your stone, refine the details and create jewellery that feels
            entirely yours.
          </p>
          <Action onClick={start}>Start your bespoke design →</Action>
          <button
            className="cu-text-link"
            onClick={() => go("Private consultation")}
          >
            Book a private consultation →
          </button>
        </div>
        <img src="/craft.jpg" alt="Jeweller setting a diamond by hand" />
      </div>
      <div className="cu-atelier-steps">
        <h2>From the first idea to the finished piece</h2>
        <p>Our concierge guides you through every decision.</p>
        <div>
          {[
            [
              "/campaign.jpg",
              "Share your vision",
              "Tell us about the occasion, your style and the details that matter.",
            ],
            [
              "/diamond.jpg",
              "Choose your diamond",
              "Explore shapes, origins and the qualities you want.",
            ],
            [
              "/ring_life.jpg",
              "Refine the design",
              "Discuss metal and setting with the atelier.",
            ],
            [
              "/craft.jpg",
              "Crafted for you",
              "Once a design is agreed, our team brings it to life.",
            ],
          ].map(([img, title, desc], i) => (
            <article key={title}>
              <img src={img} alt={title} />
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="wide cu-atelier-detail">
        <img src="/campaign.jpg" alt="A diamond ring worn on the hand" />
        <div>
          <h2>The details are yours</h2>
          <p>
            From a single meaningful diamond to a distinctive setting, decide
            how your piece will look and feel. If you are unsure, let our
            specialists guide you.
          </p>
          <Action primary onClick={start}>
            Start a bespoke brief →
          </Action>
          <button
            className="cu-text-link"
            onClick={() => {
              go("Home");
              requestAnimationFrame(() =>
                document.querySelector("#guide")?.scrollIntoView(),
              );
            }}
          >
            Explore the diamond guide →
          </button>
        </div>
      </div>
      <div className="cu-atelier-faq">
        <h2>Your questions, answered</h2>
        <FAQ
          data={[
            [
              "How does the bespoke design process work?",
              "Share your preferences and our atelier will discuss your brief before confirming a design.",
            ],
            [
              "Can I choose natural or lab-grown diamonds?",
              "Yes, you can specify a preference or ask our concierge for guidance.",
            ],
            [
              "Can I share inspiration for my design?",
              "Describe your inspiration in the brief. Our concierge can arrange to receive reference files separately.",
            ],
            [
              "When will I receive a quote?",
              "Our team will review your brief and contact you with next steps and a quotation.",
            ],
          ]}
        />
      </div>
      <Trust />
    </div>
  );
}
export function BespokeBrief({
  go,
  step,
  data,
  setData,
  setStep,
  submit,
  user,
}) {
  const change = (n, v) => setData((d) => ({ ...d, [n]: v }));
  const opt = (label, n, options, required = false) => (
    <Options
      key={n}
      label={label}
      name={n}
      options={options}
      value={data[n]}
      onChange={(v) => change(n, v)}
      required={required}
    />
  );
  const select = (label, n, options) => (
    <Select
      label={label}
      name={n}
      options={options}
      value={data[n]}
      onChange={(v) => change(n, v)}
    />
  );
  const next = (e) => {
    e.preventDefault();
    setStep(step + 1);
    window.scrollTo(0, 0);
  };
  return (
    <div className="cu-screen">
      <Crumb go={go}>
        <button onClick={() => go("Custom jewellery")}>Custom jewellery</button>{" "}
        / Bespoke brief
      </Crumb>
      <div className="cu-brief">
        <div className="cu-brief-panel">
          <small>YOUR BESPOKE BRIEF</small>
          <h3>Let's create something personal.</h3>
          <p>
            Share your preferences. You can discuss and refine every detail with
            our concierge.
          </p>
          <div className="cu-brief-stages">
            {stages.map((s, i) => (
              <button
                key={s}
                disabled={i > step}
                onClick={() => setStep(i)}
                className={i === step ? "current" : ""}
              >
                <span>{i < step ? "✓" : i + 1}</span>
                {s}
              </button>
            ))}
          </div>
          <img src="/craft.jpg" alt="Jeweller at the bench" />
          <b>Prefer to speak to someone?</b>
          <button
            className="cu-text-link"
            onClick={() => go("Private consultation")}
          >
            Request a private consultation →
          </button>
        </div>
        <form
          onSubmit={step === 2 ? submit : next}
          className="cu-brief-content"
          key={step}
        >
          <small>
            Step {step + 1} of 3 · {stages[step]}
          </small>
          <h1>
            {
              [
                "Tell us about your piece",
                "Make it yours",
                "Let’s make it happen",
              ][step]
            }
          </h1>
          <p>
            {
              [
                "Choose what you have in mind. You can refine these selections later.",
                "Let us know your occasion, budget and ideas.",
                "Review your brief and share your contact details.",
              ][step]
            }
          </p>
          {step === 0 ? (
            <>
              {opt(
                "Jewellery type",
                "jewelry_type",
                ["Ring", "Earrings", "Necklace", "Bracelet"],
                true,
              )}
              {opt(
                "Diamond origin",
                "diamond_origin",
                ["Natural", "Lab-grown", "Not sure"],
                true,
              )}
              {opt("Diamond shape", "shape", [
                "Round",
                "Oval",
                "Pear",
                "Emerald",
                "Marquise",
                "Not sure",
              ])}
              {select(
                "Approximate diamond weight (optional) · 0.25–5 ct",
                "carat_weight",
                [
                  ...Array.from(
                    { length: 20 },
                    (_, i) => ((i + 1) / 4).toFixed(2) + " ct",
                  ),
                  "Not sure",
                ],
              )}
              {opt("Diamond colour (optional)", "diamond_colour", [
                "D",
                "E",
                "F",
                "G",
                "H",
                "I–J",
              ])}
              {opt("Diamond clarity (optional)", "diamond_clarity", [
                "FL",
                "IF",
                "VVS1",
                "VVS2",
                "VS1",
                "VS2",
                "SI1",
                "SI2",
              ])}
              {opt("Metal preference", "metal", [
                "Yellow gold",
                "White gold",
                "Rose gold",
                "Platinum",
                "Not sure",
              ])}
              {opt("Setting", "setting", [
                "Solitaire",
                "Halo",
                "Pavé",
                "Bezel",
                "Not sure",
              ])}
              <p>
                Your selections are a starting point, not a final specification.
              </p>
            </>
          ) : step === 1 ? (
            <>
              {select("Occasion", "occasion", [
                "Engagement",
                "Wedding",
                "Anniversary",
                "Gift",
                "Personal piece",
                "Other",
              ])}
              {select("Indicative budget (GBP)", "budget", [
                "Under £1,000",
                "£1,000–£2,000",
                "£2,000–£5,000",
                "£5,000–£10,000",
                "£10,000+",
                "Not sure",
              ])}
              <label className="cu-field">
                Describe your vision
                <textarea
                  name="message"
                  value={data.message || ""}
                  onChange={(e) => change("message", e.target.value)}
                  placeholder="Tell us about your inspiration, preferred style, meaningful details or must-haves."
                  maxLength={1500}
                />
              </label>
              <div className="cu-upload">
                <b>Attach inspiration (optional)</b>
                <p>JPG, PNG, WEBP or PDF · Up to 5 files, 10 MB each</p>
                <Action disabled>Choose files +</Action>
                <small>
                  File uploads are not enabled yet. Please share inspiration
                  with your concierge.
                </small>
              </div>
            </>
          ) : (
            <>
              <div className="cu-brief-review">
                <h3>Your design brief</h3>
                {[
                  [
                    "Jewellery / shape",
                    [data.jewelry_type, data.shape].filter(Boolean).join(" · "),
                  ],
                  ["Diamond origin", data.diamond_origin],
                  ["Diamond weight", data.carat_weight],
                  ["Diamond colour", data.diamond_colour],
                  ["Diamond clarity", data.diamond_clarity],
                  [
                    "Metal / setting",
                    [data.metal, data.setting].filter(Boolean).join(" · "),
                  ],
                  [
                    "Occasion / budget",
                    [data.occasion, data.budget].filter(Boolean).join(" · "),
                  ],
                  ["Inspiration files", "None attached"],
                ].map(([label, value]) => (
                  <div key={label} className="cu-between">
                    <span>{label}</span>
                    <span>{value || "Not specified"}</span>
                  </div>
                ))}
                <button
                  className="cu-text-link"
                  type="button"
                  onClick={() => setStep(0)}
                >
                  Edit design preferences →
                </button>
              </div>
              <div className="cu-two">
                <Field
                  label="Full name *"
                  name="name"
                  value={data.name ?? user?.user_metadata?.full_name}
                  onChange={(v) => change("name", v)}
                  placeholder="Your full name"
                  required
                />
                <Field
                  label="Email address *"
                  name="email"
                  type="email"
                  value={data.email ?? user?.email}
                  onChange={(v) => change("email", v)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <Field
                label="Phone number"
                name="phone"
                value={data.phone}
                onChange={(v) => change("phone", v)}
                placeholder="+44  Enter phone number"
                type="tel"
              />
              <p>
                By submitting, you agree that DETARA may contact you about this
                brief. A bespoke quote is confirmed separately.
              </p>
            </>
          )}
          <div className="cu-form-nav">
            <Action
              onClick={() =>
                step === 0 ? go("Custom jewellery") : setStep(step - 1)
              }
            >
              {step === 0 ? "Back to atelier" : "← Back"}
            </Action>
            <button className="cu-action cu-primary" type="submit">
              {
                [
                  "Continue to inspiration →",
                  "Continue to contact →",
                  "Submit bespoke request →",
                ][step]
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
export function ConciergeModal({ service, user, close, submit, busy, error }) {
  const [method, setMethod] = useState("Email");
  const title =
    service.kind === "Private consultation"
      ? "Book a private consultation"
      : service.kind === "Request invoice"
        ? "Request an invoice"
        : service.kind === "Reserve this piece"
          ? "Reserve this piece"
          : "Speak with concierge";
  const p = service.product;
  return (
    <Overlay close={close} label={title}>
      <form onSubmit={submit} className="cu-service">
        <div className="cu-between">
          <small>PERSONAL CONCIERGE</small>
          <button type="button" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
        <h2>{title}</h2>
        <p>
          {service.kind === "Private consultation"
            ? "Tell us how we can help. A personal concierge will contact you to arrange a consultation."
            : service.kind === "Reserve this piece"
              ? "Request a reservation for your selected piece. Our concierge will confirm availability."
              : service.kind === "Request invoice"
                ? "Request an invoice for your selected piece. Our concierge will be in touch."
                : "Tell us how we can help. Our concierge will be in touch."}
        </p>
        {p && (
          <div className="cu-selected-piece">
            <Photo p={p} />
            <div>
              <h3>{p.name}</h3>
              <Meta p={p} />
              <b>{gbp(p.price)}</b>
            </div>
          </div>
        )}
        <div className="cu-two">
          <Field
            label="Full name *"
            name="name"
            required
            placeholder="Your full name"
            value={user?.user_metadata?.full_name}
          />
          <Field
            label="Email address *"
            name="email"
            type="email"
            required
            value={user?.email}
            placeholder="you@example.com"
          />
        </div>
        <Field
          name="phone"
          label="Phone number (required for WhatsApp or phone)"
          required={method !== "Email"}
          type="tel"
          placeholder="+44  Enter phone number"
        />
        <Options
          label="Preferred contact method"
          name="preferred_contact"
          options={["Email", "WhatsApp", "Phone"]}
          value={method}
          onChange={setMethod}
        />
        <label className="cu-field">
          Message (optional)
          <textarea
            name="message"
            maxLength={1500}
            placeholder="Tell us about your jewellery, preferences or questions."
          />
        </label>
        <p className="cu-note">
          {service.kind === "Private consultation"
            ? "Your consultation is requested, not yet booked. We will arrange a time with you."
            : "Our concierge will confirm your request separately."}
        </p>
        {error && (
          <p className="cu-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="cu-action cu-primary">
          {busy
            ? "Sending…"
            : service.kind === "Private consultation"
              ? "Request consultation"
              : service.kind === "Reserve this piece"
                ? "Send reservation request"
                : service.kind === "Request invoice"
                  ? "Request invoice"
                  : "Send request"}
        </button>
        <small>Your details are used to respond to this request.</small>
      </form>
    </Overlay>
  );
}
export function Received({ go, reference, bespoke }) {
  return (
    <div className="cu-screen">
      <Crumb go={go}>Request received</Crumb>
      <div className="cu-received">
        <img src="/craft.jpg" alt="Atelier craftsmanship" />
        <div>
          <small>THANK YOU</small>
          <h1>
            {bespoke
              ? "Your bespoke journey begins here."
              : "Your request has been received."}
          </h1>
          <p>
            Our concierge will review your request and be in touch with you.
          </p>
          {reference && (
            <p>
              Request reference: {reference} · Keep this for correspondence.
            </p>
          )}
          <Action primary onClick={() => go("All jewellery")}>
            Continue exploring jewellery →
          </Action>
          {bespoke && (
            <button
              className="cu-text-link"
              onClick={() => go("Custom jewellery")}
            >
              Return to custom jewellery →
            </button>
          )}
        </div>
      </div>
      <Trust />
    </div>
  );
}
