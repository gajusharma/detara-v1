"use client";
import { useState } from "react";
import { Trust, Bottom } from "./store";
import { customerName } from "./account-name.mjs";
import { Action, Field, Crumb, Photo, Overlay, gbp, count } from "./customer";
export function Password({ name, label, placeholder, minLength = 8 }) {
  const [show, setShow] = useState(false);
  return (
    <label className="cu-field">
      {label}
      <div className="cu-password">
        <input
          name={name}
          type={show ? "text" : "password"}
          minLength={minLength}
          required
          placeholder={placeholder}
          autoComplete={
            name === "current" || minLength === 1
              ? "current-password"
              : "new-password"
          }
        />
        <button type="button" onClick={() => setShow(!show)}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}
export function AuthScreen({
  page,
  go,
  submit,
  oauth,
  notice,
  busy,
  email,
  error,
}) {
  let signup = page === "Register",
    forgot = page === "Forgot password",
    reset = page === "Reset password",
    verify = page === "Verify email",
    confirmed = page === "Email confirmed";
  let title = signup
    ? "Create your account"
    : forgot
      ? "Forgot your password?"
      : reset
        ? "Create a new password"
        : "Welcome back";
  if (verify || confirmed)
    return (
      <div className="cu-screen">
        <div className="cu-auth">
          <div className="cu-auth-campaign">
            <img src="/campaign.jpg" alt="Diamond jewellery worn on the hand" />
            <div>
              <h3>Jewellery to make your own.</h3>
              <p>Discover pieces to treasure, now and for years to come.</p>
            </div>
          </div>
          <form className="cu-auth-form cu-verify" onSubmit={submit}>
            <div className="cu-verify-icon" aria-hidden="true">
              {confirmed ? "✓" : "✉"}
            </div>
            <h1>{confirmed ? "Email verified" : "Check your email"}</h1>
            <p role="status">
              {notice ||
                (confirmed
                  ? "Your email address is verified."
                  : "Follow the confirmation link in your inbox to activate your DETARA account.")}
            </p>
            {!confirmed && (
              <>
                <Field
                  name="email"
                  label="Email address"
                  value={email}
                  type="email"
                  required
                  autoComplete="email"
                />
                {error && (
                  <p role="alert" className="cu-auth-error">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="cu-action cu-primary"
                >
                  {busy ? "Please wait…" : "Resend verification email"}
                </button>
                <div className="cu-auth-link">
                  <button type="button" onClick={() => go("Login")}>
                    Back to sign in
                  </button>
                </div>
              </>
            )}
            {confirmed && (
              <Action primary onClick={() => go("Account")}>
                Go to your account →
              </Action>
            )}
          </form>
        </div>
        <Trust />
      </div>
    );
  return (
    <div className="cu-screen">
      <div className="cu-auth">
        <div className="cu-auth-campaign">
          <img src="/campaign.jpg" alt="Diamond jewellery worn on the hand" />
          <div>
            <h3>Jewellery to make your own.</h3>
            <p>Discover pieces to treasure, now and for years to come.</p>
          </div>
        </div>
        <form onSubmit={submit} className="cu-auth-form">
          <h1>{title}</h1>
          <p>
            {signup
              ? "Save your favourite pieces and keep every order in one place."
              : forgot
                ? "Enter your email address and we'll send you a link to reset your password."
                : reset
                  ? "Choose a new password for your DETARA account."
                  : "Sign in to view your saved pieces, orders and personal details."}
          </p>
          {signup && (
            <div className="cu-two">
              <Field
                name="first_name"
                label="First name"
                placeholder="First name"
                required
              />
              <Field
                name="last_name"
                label="Last name"
                placeholder="Last name"
                required
              />
            </div>
          )}
          {!reset && (
            <Field
              type="email"
              name="email"
              label="Email address"
              placeholder="Enter your email address"
              required
              autoComplete="email"
            />
          )}
          {!forgot && (
            <Password
              name="password"
              label={reset ? "New password" : "Password"}
              placeholder={
                signup
                  ? "Create a password"
                  : reset
                    ? "Enter new password"
                    : "Enter your password"
              }
              minLength={signup || reset ? 8 : 1}
            />
          )}{" "}
          {(signup || reset) && (
            <>
              <small>Use at least 8 characters.</small>
              <Password
                name="confirm"
                label="Confirm password"
                placeholder="Re-enter your password"
              />
            </>
          )}
          {!signup && !forgot && !reset && (
            <button
              className="cu-forgot"
              type="button"
              onClick={() => go("Forgot password")}
            >
              Forgot password?
            </button>
          )}
          {signup && (
            <p className="cu-auth-terms">
              By creating an account, you agree to our <u>Terms & Conditions</u>{" "}
              and acknowledge our <u>Privacy Policy</u>.
            </p>
          )}
          {notice && (
            <p role="status" className="cu-auth-notice">
              {notice}
            </p>
          )}
          {error && (
            <p role="alert" className="cu-auth-error">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="cu-action cu-primary"
          >
            {busy
              ? "Please wait…"
              : signup
                ? "Create account"
                : forgot
                  ? "Send reset link"
                  : reset
                    ? "Update password"
                    : "Sign in"}
          </button>
          {!forgot && !reset && (
            <>
              <div className="cu-or">
                <span>Or continue with</span>
              </div>
              <div className="cu-social">
                {["Google", "Apple", "Facebook"].map((x) => (
                  <Action key={x} onClick={() => oauth(x.toLowerCase())}>
                    {x}
                  </Action>
                ))}
              </div>
            </>
          )}
          <div className="cu-auth-link">
            {signup ? (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => go("Login")}>
                  Sign in
                </button>
              </>
            ) : forgot || reset ? (
              <button type="button" onClick={() => go("Login")}>
                ← Back to sign in
              </button>
            ) : (
              <>
                New to DETARA?{" "}
                <button type="button" onClick={() => go("Register")}>
                  Create an account
                </button>
              </>
            )}
          </div>
        </form>
      </div>
      <Trust />
    </div>
  );
}
const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
const ref = (o) => o.erp_id || "DT-" + o.id.slice(0, 8).toUpperCase();
const addressText = (a) =>
  [
    a?.line1,
    a?.line2,
    [a?.city, a?.postcode].filter(Boolean).join(", "),
    a?.country,
  ]
    .filter(Boolean)
    .join("\n");
const itemImage = (item, list) => ({
  ...item,
  image: list.find((p) => p.id === item.id)?.image,
  erp_listing: list.find((p) => p.id === item.id)?.erp_listing,
});
function OrderCard({ o, list, go }) {
  return (
    <div className="cu-order-card">
      <div className="cu-order-head">
        <b>{ref(o)}</b>
        <span>{fmtDate(o.created)}</span>
        <span className="cu-status">{o.status}</span>
        <b>{gbp(o.total)}</b>
      </div>
      {(o.items || []).map((item, i) => (
        <div className="cu-order-product" key={i}>
          <Photo p={itemImage(item, list)} />
          <div>
            <b>{item.name}</b>
            <p>
              {[item.metal, item.origin, item.carat, item.size]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <small>
              {item.qty} item{item.qty > 1 ? "s" : ""}
            </small>
          </div>
          {i === 0 && (
            <Action onClick={() => go("Order:" + o.id)}>View order →</Action>
          )}
        </div>
      ))}
    </div>
  );
}
export function AddressFields({ a = {}, valueName = "name" }) {
  return (
    <>
      <Field label="Full name" name={valueName} value={a.name} required />
      <Field
        label="Country / region"
        name="country"
        value={a.country || "United Kingdom"}
        required
      />
      <Field label="Address line 1" name="line1" value={a.line1} required />
      <Field label="Address line 2 (optional)" name="line2" value={a.line2} />
      <div className="cu-two">
        <Field label="Town / city" name="city" value={a.city} required />
        <Field label="Postcode" name="postcode" value={a.postcode} required />
      </div>
    </>
  );
}
const stages = [
  "Order & Preparation",
  "Design & Craftsmanship",
  "Quality & Certification",
  "Packaging & Dispatch",
  "Delivery",
];
function Journey({ o, go, full = false }) {
  const status = String(o.status || "");
  const milestone = o.milestone || "";
  const done = status === "Delivered";
  const shipped = done || status === "Shipped";
  const started = status === "In production" || shipped;
  const stageByMilestone = {
    CAD: 1,
    Casting: 1,
    Setting: 1,
    Polishing: 1,
    QC: 2,
    Dispatch: 3,
    Delivered: 4,
  };
  const current =
    done || shipped ? 4 : started ? (stageByMilestone[milestone] ?? 1) : 0;
  return (
    <div className="cu-account-box">
      <div className="cu-between">
        <h3>
          {full
            ? "Production journey"
            : status === "In production"
              ? "Your jewellery is being made"
              : "Your order status"}
        </h3>
        <span className="cu-status">{status}</span>
      </div>
      {milestone && <p className="cu-progress-note">{milestone}</p>}
      <div className={"cu-timeline" + (full ? " full" : "")}>
        {stages.map((s, i) => (
          <div
            className={
              i < current || done ? "complete" : i === current ? "current" : ""
            }
            key={s}
          >
            <span>
              {i < current || done ? "✓" : String(i + 1).padStart(2, "0")}
            </span>
            <b>{s}</b>
            <small>
              {["Cancelled", "Expired"].includes(status)
                ? "Cancelled"
                : i < current || done
                  ? "Completed"
                  : i === current
                    ? "Current stage"
                    : "Upcoming"}
            </small>
          </div>
        ))}
      </div>
      <p>
        {o.tracking
          ? "Tracking: " + o.tracking
          : "Tracking details will appear here once your order is dispatched."}
      </p>
      {!full && (
        <Action onClick={() => go("Journey:" + o.id)}>
          View production journey
        </Action>
      )}
    </div>
  );
}
export function AccountScreen({
  page,
  user,
  orders,
  list,
  go,
  signout,
  updateProfile,
  updatePassword,
  request,
  busy,
  notice,
}) {
  const [status, setStatus] = useState("All statuses"),
    [addressModal, setAddressModal] = useState(null),
    [removeModal, setRemoveModal] = useState(null),
    [privacyModal, setPrivacyModal] = useState(null);
  const md = user.user_metadata || {},
    addresses = Array.isArray(md.detara_addresses) ? md.detara_addresses : [],
    defaultAddress = addresses.find((a) => a.default) || addresses[0],
    name = customerName(user, orders);
  const mine = orders.filter((o) => o.owner_id === user.id);
  const [sub, id] = page.split(":"),
    o = mine.find((x) => x.id === id);
  const action = (fn) => (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    fn(f);
  };
  const saveAddress = (f) => {
    const existing = addressModal?.id;
    let next = addresses.filter((a) => a.id !== existing);
    const a = {
      ...f,
      id: existing || crypto.randomUUID(),
      default: !!f.default || next.length === 0,
    };
    if (a.default) next = next.map((x) => ({ ...x, default: false }));
    next.push(a);
    updateProfile({ detara_addresses: next }, () => setAddressModal(null));
  };
  const cards = mine.filter(
    (x) => status === "All statuses" || x.status === status,
  );
  const panel =
    page === "Account"
      ? "Account"
      : page === "Orders" || ["Order", "Journey", "Support"].includes(sub)
        ? "Orders"
        : "Profile";
  return (
    <div className="cu-screen cu-account-screen">
      <Crumb go={go}>
        <button onClick={() => go("Account")}>My account</button>
        {page !== "Account"
          ? " / " + (panel === "Orders" ? "Orders" : "Profile & addresses")
          : ""}
      </Crumb>
      <div className="cu-account">
        <div className="cu-account-nav">
          <small>YOUR ACCOUNT</small>
          {[
            ["Overview", "Account"],
            ["My orders", "Orders"],
            ["Profile & addresses", "Profile"],
            ["Wishlist", "Wishlist"],
          ].map(([label, path]) => (
            <button
              key={path}
              className={panel === path ? "current" : ""}
              onClick={() => go(path)}
            >
              {label}
              {panel === path && <span>→</span>}
            </button>
          ))}
          <button onClick={signout}>Sign out</button>
        </div>
        <div
          className="cu-account-main"
          role="region"
          aria-label="Account content"
          tabIndex={0}
        >
          {notice && (
            <p role="status" className="cu-auth-notice">
              {notice}
            </p>
          )}
          {page === "Account" ? (
            <>
              <h1>Welcome back{name ? ", " + name : ""}</h1>
              <p>Manage your orders and personal details, all in one place.</p>
              <div className="cu-between cu-account-sub">
                <h3>Your latest order</h3>
                <button className="cu-text-link" onClick={() => go("Orders")}>
                  View all orders →
                </button>
              </div>
              {mine[0] ? (
                <OrderCard o={mine[0]} list={list} go={go} />
              ) : (
                <div className="cu-account-box">
                  <p>You haven't placed an order yet.</p>
                  <Action onClick={() => go("All jewellery")}>
                    Explore jewellery →
                  </Action>
                </div>
              )}
              <div className="cu-two">
                <div className="cu-account-box">
                  <h3>Profile details</h3>
                  <p>
                    {name && (
                      <>
                        {name}
                        <br />
                      </>
                    )}
                    {user.email}
                    {md.phone && (
                      <>
                        <br />
                        {md.phone}
                      </>
                    )}
                  </p>
                  <button
                    className="cu-text-link"
                    onClick={() => go("Profile")}
                  >
                    Edit profile →
                  </button>
                </div>
                <div className="cu-account-box">
                  <h3>Default delivery address</h3>
                  <p style={{ whiteSpace: "pre-line" }}>
                    {defaultAddress
                      ? addressText(defaultAddress)
                      : "No delivery address saved."}
                  </p>
                  <button
                    className="cu-text-link"
                    onClick={() => go("Profile")}
                  >
                    Manage addresses →
                  </button>
                </div>
              </div>
            </>
          ) : page === "Orders" ? (
            <>
              <h1>My orders</h1>
              <p>Review recent purchases and follow their progress.</p>
              <div className="cu-between cu-account-sub">
                <p>{cards.length} orders</p>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {["All statuses", ...new Set(mine.map((x) => x.status))].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </div>
              {cards.length ? (
                cards.map((o) => (
                  <OrderCard key={o.id} o={o} list={list} go={go} />
                ))
              ) : (
                <div className="cu-account-box">
                  <h3>No orders yet</h3>
                  <p>Orders will appear here once placed.</p>
                  <Action onClick={() => go("All jewellery")}>
                    Explore jewellery →
                  </Action>
                </div>
              )}
            </>
          ) : page === "Profile" ? (
            <>
              <h1>Profile & addresses</h1>
              <p>
                Keep your personal details and delivery preferences up to date.
              </p>
              <form
                className="cu-account-box"
                onSubmit={action((f) =>
                  updateProfile({
                    full_name: f.name,
                    phone: f.phone,
                    marketing_opt_in: !!f.marketing,
                  }),
                )}
              >
                <h3>Personal details</h3>
                <div className="cu-two">
                  <Field label="Full name" name="name" value={name} required />
                  <Field
                    label="Phone"
                    name="phone"
                    value={md.phone}
                    type="tel"
                  />
                </div>
                <Field
                  label="Email address · read only"
                  name="email"
                  value={user.email}
                  readOnly
                />
                <label className="cu-check">
                  <input
                    type="checkbox"
                    name="marketing"
                    defaultChecked={!!md.marketing_opt_in}
                  />{" "}
                  Receive DETARA news and private collection previews
                </label>
                <button
                  className="cu-action cu-primary"
                  type="submit"
                  disabled={busy}
                >
                  Save changes
                </button>
              </form>
              <div className="cu-between cu-account-sub">
                <h3>Saved addresses</h3>
                <Action onClick={() => setAddressModal({})}>
                  + Add address
                </Action>
              </div>
              <div className="cu-addresses">
                {addresses.map((a) => (
                  <div className="cu-account-box" key={a.id}>
                    {a.default && (
                      <span className="cu-status">Default address</span>
                    )}
                    <h4>{a.name}</h4>
                    <p style={{ whiteSpace: "pre-line" }}>{addressText(a)}</p>
                    <div className="cu-address-buttons">
                      <button onClick={() => setAddressModal(a)}>
                        Edit address
                      </button>
                      <button onClick={() => setRemoveModal(a)}>Remove</button>
                      {!a.default && (
                        <button
                          onClick={() =>
                            updateProfile({
                              detara_addresses: addresses.map((x) => ({
                                ...x,
                                default: x.id === a.id,
                              })),
                            })
                          }
                        >
                          Set default
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {!addresses.length && <p>No saved addresses.</p>}
              </div>
              <div className="cu-account-box">
                <h3>Account security & privacy</h3>
                <p>
                  Manage your password and control your personal information.
                </p>
                <div className="cu-inline-actions">
                  <Action onClick={() => go("Security")}>
                    Change password
                  </Action>
                  <Action onClick={() => go("Privacy")}>
                    Privacy & personal data
                  </Action>
                </div>
              </div>
            </>
          ) : page === "Security" ? (
            <>
              <button className="cu-text-link" onClick={() => go("Profile")}>
                ← Profile & addresses
              </button>
              <h1>Account security</h1>
              <p>Keep your DETARA account protected.</p>
              <form
                className="cu-account-box"
                onSubmit={action(updatePassword)}
              >
                <h3>Change password</h3>
                <p>Enter your current password and choose a new password.</p>
                <div className="cu-narrow">
                  <Password
                    label="Current password *"
                    name="current"
                    placeholder="Enter current password"
                    minLength={1}
                  />
                  <Password
                    label="New password *"
                    name="password"
                    placeholder="Enter new password"
                  />
                  <Password
                    label="Confirm new password *"
                    name="confirm"
                    placeholder="Repeat new password"
                  />
                </div>
                <button className="cu-action cu-primary" disabled={busy}>
                  Update password
                </button>
                <p>
                  For a social sign-in account, use your provider’s supported
                  security settings.
                </p>
              </form>
            </>
          ) : page === "Privacy" ? (
            <>
              <button className="cu-text-link" onClick={() => go("Profile")}>
                ← Profile & addresses
              </button>
              <h1>Privacy & personal data</h1>
              <p>
                Manage the personal information associated with your DETARA
                account.
              </p>
              {[
                [
                  "Request your personal data",
                  "Request a copy of the personal data associated with your account. We’ll ask you to verify your identity first.",
                  "Request data export",
                ],
                [
                  "Request account deletion",
                  "Ask us to delete or anonymise your personal information. Your request is reviewed before deletion.",
                  "Request account deletion",
                ],
              ].map(([title, desc, button], i) => (
                <div className="cu-account-box" key={title}>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <Action primary={!i} onClick={() => setPrivacyModal(button)}>
                    {button}
                  </Action>
                </div>
              ))}
            </>
          ) : o ? (
            <>
              <button
                className="cu-text-link"
                onClick={() => go(sub === "Order" ? "Orders" : "Order:" + o.id)}
              >
                ← {sub === "Order" ? "Back to orders" : "Back to order details"}
              </button>
              <h1>
                {sub === "Journey"
                  ? "Production journey"
                  : sub === "Support"
                    ? "Order support"
                    : "Order " + ref(o)}
              </h1>
              <p>
                {sub === "Order"
                  ? "Placed on " + fmtDate(o.created)
                  : "Order " + ref(o)}
              </p>
              {sub === "Support" ? (
                <form
                  className="cu-account-box"
                  onSubmit={action((f) =>
                    request({ type: "Order support", order_id: o.id, ...f }),
                  )}
                >
                  <h3>Tell us how we can help</h3>
                  <Field
                    label="Subject *"
                    name="subject"
                    placeholder="e.g. Delivery update"
                    required
                  />
                  <label className="cu-field">
                    Message *
                    <textarea
                      name="message"
                      required
                      maxLength={1500}
                      placeholder="Tell us what you need help with."
                    />
                  </label>
                  <p>Please don't include card details.</p>
                  <button className="cu-action cu-primary">
                    Submit support request
                  </button>
                </form>
              ) : (
                <>
                  <Journey o={o} go={go} full={sub === "Journey"} />
                  {sub === "Order" && (
                    <div className="cu-order-layout">
                      <div>
                        <div className="cu-account-box">
                          <h3>Your pieces ({count(o.items || [])})</h3>
                          {(o.items || []).map((p, i) => (
                            <div className="cu-order-product" key={i}>
                              <Photo p={itemImage(p, list)} />
                              <div>
                                <h3>{p.name}</h3>
                                <p>
                                  {[p.metal, p.origin, p.carat, p.size]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                                <b>
                                  Qty {p.qty} · {gbp(p.price * p.qty)}
                                </b>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="cu-account-box">
                          <h3>Delivery address</h3>
                          <p style={{ whiteSpace: "pre-line" }}>
                            {o.customer?.name}
                            <br />
                            {o.customer?.address}
                          </p>
                        </div>
                      </div>
                      <div className="cu-summary">
                        <h3>Order summary</h3>
                        <div className="cu-between">
                          <span>Total</span>
                          <b>{gbp(o.total)}</b>
                        </div>
                        <p>
                          {o.status} · {o.method}
                        </p>
                        <h4>Need help with your order?</h4>
                        <Action onClick={() => go("Concierge")}>
                          Contact concierge
                        </Action>
                        <Action onClick={() => go("Support:" + o.id)}>
                          Request order support
                        </Action>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <div className="cu-empty">
              <h3>Order not found</h3>
              <Action onClick={() => go("Orders")}>Back to orders</Action>
            </div>
          )}
          {page === "Account" && (
            <div className="cu-band">
              <div>
                <h3>Here to help</h3>
                <p>
                  For questions about your order or jewellery, speak with our
                  concierge.
                </p>
              </div>
              <Action onClick={() => go("Concierge")}>
                Contact concierge →
              </Action>
            </div>
          )}
          <div className="cu-account-extras">
            <Trust />
            <Bottom go={go} compact />
          </div>
        </div>
      </div>
      {addressModal && (
        <Overlay close={() => setAddressModal(null)} label="Delivery address">
          <form className="cu-service" onSubmit={action(saveAddress)}>
            <div className="cu-between">
              <h2>{addressModal.id ? "Edit" : "Add"} delivery address</h2>
              <button
                type="button"
                onClick={() => setAddressModal(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <AddressFields a={{ name, ...addressModal }} />
            <label className="cu-check">
              <input
                type="checkbox"
                name="default"
                defaultChecked={!!addressModal.default}
              />{" "}
              Set as default delivery address
            </label>
            <button className="cu-action cu-primary" disabled={busy}>
              Save address
            </button>
          </form>
        </Overlay>
      )}
      {removeModal && (
        <Overlay close={() => setRemoveModal(null)} label="Remove address">
          <div className="cu-service">
            <h2>Remove delivery address?</h2>
            <p>{addressText(removeModal)}</p>
            <div className="cu-inline-actions">
              <Action onClick={() => setRemoveModal(null)}>Cancel</Action>
              <Action
                primary
                onClick={() => {
                  let next = addresses.filter((x) => x.id !== removeModal.id);
                  if (next.length && !next.some((a) => a.default))
                    next[0] = { ...next[0], default: true };
                  updateProfile({ detara_addresses: next }, () =>
                    setRemoveModal(null),
                  );
                }}
              >
                Remove address
              </Action>
            </div>
          </div>
        </Overlay>
      )}
      {privacyModal && (
        <Overlay close={() => setPrivacyModal(null)} label={privacyModal}>
          <div className="cu-service">
            <h2>{privacyModal}</h2>
            <p>
              Our team will contact you to verify your identity and process your
              request.
            </p>
            <div className="cu-inline-actions">
              <Action onClick={() => setPrivacyModal(null)}>Cancel</Action>
              <Action
                primary
                onClick={() =>
                  request({ type: privacyModal, message: privacyModal }, () =>
                    setPrivacyModal(null),
                  )
                }
              >
                Confirm request
              </Action>
            </div>
          </div>
        </Overlay>
      )}
    </div>
  );
}
