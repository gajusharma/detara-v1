"use client";
import { useState } from "react";
import { Trust } from "./store";
import { Action, Field, Photo, gbp, count, subtotal } from "./customer";
export function CheckoutHeader({ go, step }) {
  return (
    <header className="cu-checkout-header">
      <div>
        <button onClick={() => go("Bag")}>← Back to bag</button>
        <button className="logo" onClick={() => go("Home")}>
          DETARA
        </button>
        <span>Secure checkout</span>
      </div>
      <div className="cu-checkout-steps">
        {["Delivery", "Payment", "Confirmation"].map((s, i) => (
          <div
            key={s}
            className={i < step ? "done" : i === step ? "current" : ""}
          >
            <span>{i + 1}</span>
            {s}
          </div>
        ))}
      </div>
    </header>
  );
}
export function CheckoutFooter({ go }) {
  return (
    <div className="cu-checkout-footer">
      <span>© DETARA 2026</span>
      <span>Privacy policy · Terms & conditions · Delivery & returns</span>
      <button onClick={() => go("Concierge")}>
        Need help? Contact concierge →
      </button>
    </div>
  );
}
function Summary({ bag, review }) {
  return (
    <div className="cu-summary cu-checkout-summary">
      <div className="cu-between">
        <h3>Order summary</h3>
        <span>{count(bag)} pieces</span>
      </div>
      {bag.map((p, i) => (
        <div className="cu-checkout-item" key={i}>
          <Photo p={p} />
          <div>
            <h3>{p.name}</h3>
            <p>{[p.carat, p.origin, p.shape].filter(Boolean).join(" · ")}</p>
            <p>
              {[p.metal, p.size !== "One size" ? p.size : ""]
                .filter(Boolean)
                .join(" · ")}{" "}
              · Qty {p.qty}
            </p>
            <b>{gbp(p.price * p.qty)}</b>
          </div>
        </div>
      ))}
      <div className="cu-between">
        <span>Subtotal</span>
        {gbp(subtotal(bag))}
      </div>
      <div className="cu-between">
        <span>Delivery</span>
        <span>
          {review ? "Included in demo total" : "Calculated at checkout"}
        </span>
      </div>
      <div className="cu-between">
        <span>Tax</span>
        <span>
          {review ? "Included in demo total" : "Calculated at checkout"}
        </span>
      </div>
      <div className="cu-between cu-total">
        <b>{review ? "Total to pay" : "Estimated total"}</b>
        <b>{gbp(subtotal(bag))}</b>
      </div>
      {!review && <p>Payable total will be confirmed before payment.</p>}
      <p>Payment is processed in GBP.</p>
    </div>
  );
}
const choices = [
  [
    "Card",
    "Credit or debit card",
    "Secure card payment through Stripe. Card payment is not enabled in this demo.",
  ],
  [
    "Bank transfer",
    "Bank transfer",
    "Pay directly to the bank account in GBP after receiving verified payment instructions.",
  ],
  [
    "Concierge",
    "Pay with concierge",
    "Place a pending order and arrange payment with our team.",
  ],
];
export function CheckoutScreen({
  bag,
  user,
  go,
  delivery,
  setDelivery,
  payment,
  setPayment,
  submit,
  busy,
  signin,
  step,
  setStep,
  placed,
}) {
  const md = user?.user_metadata || {},
    addresses = Array.isArray(md.detara_addresses) ? md.detara_addresses : [];
  const [address, setAddress] = useState(
    () => addresses.find((a) => a.default)?.id || addresses[0]?.id || "new",
  );
  const saved = addresses.find((a) => a.id === address);
  const d = { ...delivery, ...(!delivery.line1 && saved ? saved : {}) };
  const contactName =
    delivery.name ||
    md.full_name ||
    [md.first_name, md.last_name].filter(Boolean).join(" ");
  if (step === 2 && placed)
    return (
      <div className="cu-screen">
        <div className="cu-checkout-confirm">
          <small>
            {placed.method === "Bank transfer"
              ? "BANK TRANSFER"
              : "CONCIERGE PAYMENT"}
          </small>
          <h1>
            {placed.method === "Bank transfer"
              ? "Awaiting bank transfer"
              : "Your order request is received"}
          </h1>
          <p>
            Your order is pending payment. Our concierge will confirm the next
            steps.
          </p>
          <div className="cu-summary">
            <div className="cu-between">
              <span>Order reference</span>
              <b>DT-{placed.id.slice(0, 8).toUpperCase()}</b>
            </div>
            <div className="cu-between">
              <span>Total to pay</span>
              <b>{gbp(placed.total)}</b>
            </div>
            <p>
              {placed.method === "Bank transfer"
                ? "Use your order reference when payment instructions are provided. This is a demonstration; do not send funds."
                : "Our team will contact you to arrange payment. No payment has been taken."}
            </p>
          </div>
          <Action primary onClick={() => go("Order:" + placed.id)}>
            View your order →
          </Action>
          <Action onClick={() => go("All jewellery")}>Continue shopping</Action>
        </div>
        <Trust />
      </div>
    );
  if (!bag.length)
    return (
      <div className="cu-screen">
        <div className="cu-empty">
          <h2>Your bag is empty.</h2>
          <Action onClick={() => go("All jewellery")}>
            Continue shopping →
          </Action>
        </div>
        <Trust />
      </div>
    );
  const deliverySubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const a = saved && address !== "new" ? saved : f;
    setDelivery({
      ...f,
      ...Object.fromEntries(
        ["line1", "line2", "city", "postcode", "country"].map((k) => [
          k,
          a[k] || "",
        ]),
      ),
      address: [a.line1, a.line2, a.city, a.postcode, a.country]
        .filter(Boolean)
        .join(", "),
    });
    setStep(1);
    window.scrollTo(0, 0);
  };
  return (
    <div className="cu-screen cu-checkout">
      <div className="cu-checkout-title">
        <h1>{step === 0 ? "Contact & delivery" : "Payment & order review"}</h1>
        <p>
          {step === 0
            ? "Enter your details to receive delivery updates and order confirmation."
            : "Review your contact information, delivery address and payment method."}
        </p>
      </div>
      <div className="cu-checkout-grid">
        <div>
          {step === 0 ? (
            <form onSubmit={deliverySubmit}>
              <div className="cu-checkout-message">
                <span>
                  {user
                    ? "Checking out as " + user.email
                    : "Checking out as a guest"}
                </span>
                {!user && (
                  <button type="button" onClick={signin}>
                    Already have an account? Sign in →
                  </button>
                )}
              </div>
              <h3>Contact details</h3>
              <div className="cu-two">
                <Field
                  label="Full name"
                  name="name"
                  value={contactName}
                  required
                />
                <Field
                  label="Phone"
                  name="phone"
                  value={delivery.phone || md.phone}
                  type="tel"
                  required
                />
              </div>
              <Field
                label="Email address"
                name="email"
                type="email"
                value={delivery.email || user?.email}
                required
              />
              <div className="cu-checkout-divider" />
              <h3>Delivery address</h3>
              {addresses.length > 0 && (
                <div className="cu-address-select">
                  {addresses.map((a) => (
                    <label
                      key={a.id}
                      className={address === a.id ? "selected" : ""}
                    >
                      <input
                        type="radio"
                        name="address_choice"
                        checked={address === a.id}
                        onChange={() => setAddress(a.id)}
                      />
                      <span>
                        {a.name} · {a.line1}, {a.city}, {a.postcode},{" "}
                        {a.country}
                      </span>
                    </label>
                  ))}
                  <label className={address === "new" ? "selected" : ""}>
                    <input
                      type="radio"
                      name="address_choice"
                      checked={address === "new"}
                      onChange={() => setAddress("new")}
                    />{" "}
                    Add a new delivery address
                  </label>
                </div>
              )}
              {(!saved || address === "new") && (
                <div key={address}>
                  <Field
                    label="Country / region"
                    name="country"
                    value={d.country || "United Kingdom"}
                    required
                  />
                  <Field
                    label="Address line 1"
                    name="line1"
                    value={d.line1}
                    required
                  />
                  <Field
                    label="Address line 2 (optional)"
                    name="line2"
                    value={d.line2}
                    placeholder="Apartment, suite, etc."
                  />
                  <div className="cu-two">
                    <Field
                      label="Town / city"
                      name="city"
                      value={d.city}
                      required
                    />
                    <Field
                      label="Postcode"
                      name="postcode"
                      value={d.postcode}
                      required
                    />
                  </div>
                </div>
              )}
              <div className="cu-checkout-message block">
                <b>Insured delivery</b>
                <p>
                  Delivery availability and charges are confirmed for your
                  address before payment.
                </p>
              </div>
              <button className="cu-action cu-primary cu-full">
                Continue to payment →
              </button>
            </form>
          ) : (
            <>
              <h3>Delivery details</h3>
              <div className="cu-delivery-review">
                <div className="cu-between">
                  <b>Contact</b>
                  <button onClick={() => setStep(0)}>Edit →</button>
                </div>
                <p>
                  {delivery.name} · {delivery.email} · {delivery.phone}
                </p>
              </div>
              <div className="cu-delivery-review">
                <div className="cu-between">
                  <b>Deliver to</b>
                  <button onClick={() => setStep(0)}>Edit →</button>
                </div>
                <p>{delivery.address}</p>
              </div>
              <h3>Payment method</h3>
              <p>Select how you would like to pay.</p>
              {choices.map(([value, label, desc]) => (
                <label
                  className={
                    "cu-payment-option " + (payment === value ? "selected" : "")
                  }
                  key={value}
                >
                  <input
                    type="radio"
                    disabled={value === "Card"}
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                  />
                  <span>
                    <b>{label}</b>
                    <p>{desc}</p>
                  </span>
                </label>
              ))}
              {payment === "Bank transfer" && (
                <div className="cu-checkout-message block">
                  <b>Bank transfer details</b>
                  <p>
                    Payment instructions and the order reference will be
                    confirmed by DETARA. Test orders only; do not send funds.
                  </p>
                </div>
              )}
              {payment === "Concierge" && (
                <div className="cu-checkout-message block">
                  <b>Personal concierge</b>
                  <p>
                    Our team will contact you to arrange payment. Your order
                    remains pending until payment is verified.
                  </p>
                </div>
              )}
              <p className="cu-checkout-disclaimer">
                By continuing, you agree to the Terms & conditions and
                acknowledge the Privacy policy.
              </p>
              {!user && (
                <p>
                  Sign in or create an account to place your order. Your bag is
                  saved on this device.
                </p>
              )}
              <Action
                primary
                className="cu-action cu-primary cu-full"
                disabled={busy}
                onClick={user ? submit : signin}
              >
                {busy
                  ? "Placing order…"
                  : user
                    ? payment === "Bank transfer"
                      ? "Place order · Bank transfer →"
                      : "Place pending order →"
                    : "Sign in to complete order →"}
              </Action>
            </>
          )}
        </div>
        <div>
          <Summary bag={bag} review={step === 1} />
          <p>
            Questions about your order?{" "}
            <button onClick={() => go("Concierge")}>
              Speak with our concierge.
            </button>
          </p>
        </div>
      </div>
      <Trust />
    </div>
  );
}
