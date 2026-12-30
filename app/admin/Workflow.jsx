import { useState } from "react";
import modules from "./modules.json";
const code = (id) => "DT-" + id.slice(0, 8).toUpperCase();
const gbp = (n) =>
  "£" + n.toLocaleString("en-GB", { minimumFractionDigits: 2 });
function next(kind, stage) {
  const steps = modules[kind][0].split("|");
  if (!stage) return [steps[0]];
  if (stage === "Revision") return ["In review"];
  if (stage === "Rework") return ["Inspection"];
  if (["Lost", "Declined"].includes(stage)) return [];
  return (
    steps[steps.findIndex((s) => s.split(",").includes(stage)) + 1]?.split(
      ",",
    ) || []
  );
}
function csv(data) {
  const rows = data.map((row) =>
    row
      .map(
        (v) =>
          '"' +
          String(v ?? "")
            .replace(/^([\s]*[=+@-])/, "'$1")
            .replaceAll('"', '""') +
          '"',
      )
      .join(","),
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([rows.join("\r\n")], { type: "text/csv" }),
  );
  a.download = "DETARA-report.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Workflow({
  page,
  rows,
  orders,
  products,
  db,
  read,
  work,
  busy,
  refresh,
  N,
  match,
  go,
  events,
}) {
  const [item, edit] = useState(null),
    [sku, choose] = useState(products.find((p) => p.active && p.stock)?.id),
    [filter, F] = useState("");
  const product = products.find((p) => p.id === sku);
  const manual = page === "Orders",
    def = modules[page],
    vendors = rows.filter((r) => r.kind === "Vendors" && r.stage === "Active");
  const order = (id) => orders.find((o) => o.id === id);
  const vendor = (id) => rows.find((r) => r.id === id)?.fields[0];
  const entries = rows.filter((r) => r.kind === page);
  const due = (r) => r.due && next(r.kind, r.stage).length;
  const total = (list, i) => list.reduce((s, r) => s + Number(r.fields[i]), 0);
  const newRecord = () =>
    edit({ id: crypto.randomUUID(), revision: 0, fields: [] });
  async function confirm(table, id, expected) {
    const saved = await read(db.from(table).select().eq("id", id).single());
    if (!saved || !expected(saved))
      throw Error(
        "Could not confirm the saved record. Refresh before retrying.",
      );
    edit(null);
    N("Confirmed in database · " + code(id));
    await refresh();
  }
  function save(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    work(async () => {
      if (manual) {
        const basket = [
          {
            id: sku,
            price: product.price,
            qty: Number(f.quantity),
            size: f.size,
            metal: f.metal,
            origin: f.origin,
            carat: f.carat,
          },
        ];
        await read(
          db.rpc("erp_manual", {
            token: item.id,
            contact: { name: f.name, email: f.email, address: f.address },
            basket,
            payment: f.method,
          }),
        );
        await confirm(
          "orders",
          item.id,
          (r) =>
            r.total === product.price * Number(f.quantity) &&
            r.customer.email === f.email,
        );
      } else {
        const vals = def
          .slice(1)
          .map((_, i) => f["v" + i].trim())
          .concat(f.notes.trim());
        const target =
          e.nativeEvent.submitter?.value || next(page, item.stage)[0];
        await read(
          db.rpc("erp_save", {
            rid: item.id,
            module: page,
            vals,
            target,
            rev: item.revision,
            job: f.job || item.order_id || null,
            supplier: f.supplier || item.vendor_id || null,
            deadline: f.due || null,
          }),
        );
        await confirm(
          "erp_records",
          item.id,
          (r) =>
            r.revision === item.revision + 1 &&
            r.stage === target &&
            JSON.stringify(r.fields) === JSON.stringify(vals),
        );
      }
    });
  }
  const pick = (
    label,
    name,
    options,
    selected,
    required = true,
    locked = false,
  ) => (
    <label key={name}>
      {label}
      <select
        name={name}
        defaultValue={selected || ""}
        required={required}
        disabled={locked}
      >
        <option value="">{required ? "Select…" : "None"}</option>
        {options.map((v) => (
          <option key={v[0]} value={v[0]}>
            {v[1]}
          </option>
        ))}
      </select>
    </label>
  );
  const options = (a) => a.map((v) => [v, v]);
  const input = (label, name, value = "", type = "text", locked = false) => (
    <label key={name}>
      {label}
      <input
        name={name}
        defaultValue={value}
        required
        type={type}
        readOnly={locked}
        maxLength={240}
        min={type === "number" ? 0.001 : undefined}
        step="any"
      />
    </label>
  );
  if (page === "Reports") {
    const data = orders
      .filter((o) => match(code(o.id), o.customer.name))
      .map((o) => {
        const list = rows.filter((r) => r.order_id === o.id);
        const cost = total(
          list.filter((r) => r.kind === "Costs"),
          2,
        );
        const paid = ["Paid (test)", "Shipped", "Delivered"].includes(o.status)
          ? o.total
          : 0;
        return [code(o.id), o.customer.name, o.status, paid, cost, paid - cost];
      });
    const head = [
      "Order",
      "Client",
      "Status",
      "Paid GBP",
      "Recorded costs GBP",
      "Balance GBP",
    ];
    return (
      <div className="panel">
        <div className="cap">
          <h2>Order margins</h2>
          <button onClick={() => csv([head, ...data])}>Export CSV ↓</button>
        </div>
        <p>
          Based on test payments and recorded costs. Vendor invoices are tracked
          separately.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {head.map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r[0]}>
                  {r.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  if (page === "History")
    return (
      <div className="panel">
        {events
          .filter((e) =>
            match(e.snapshot.kind, e.snapshot.stage, ...e.snapshot.fields),
          )
          .map((e) => (
            <div className="line" key={e.id}>
              <div>
                <b>
                  {e.snapshot.kind} · {e.snapshot.fields[0]}
                </b>
                <p>
                  {e.snapshot.stage} · Version {e.snapshot.revision} · Staff{" "}
                  {e.actor.slice(0, 8)}
                </p>
              </div>
              {new Date(e.created).toLocaleString("en-GB")}
            </div>
          ))}
        {!events.length && "No changes yet."}
      </div>
    );
  if (page === "Deadlines")
    return (
      <div className="panel">
        {rows
          .filter((r) => due(r) && match(...r.fields, r.kind))
          .sort((a, b) => a.due.localeCompare(b.due))
          .map((r) => (
            <button
              className="line"
              key={r.id}
              onClick={() => go(r.kind, r.fields[0])}
            >
              <b>
                {r.kind} · {r.fields[0]}
              </b>
              <span>{r.due} →</span>
            </button>
          ))}
        {!rows.some(due) && "No upcoming deadlines."}
      </div>
    );
  if (!manual && !def) return null;
  const filtered = entries.filter(
    (r) =>
      (!filter || r.stage === filter) &&
      match(
        ...r.fields,
        r.stage,
        r.order_id && code(r.order_id),
        vendor(r.vendor_id),
      ),
  );
  const amountIndex = def?.indexOf("Amount GBP") - 1;
  const required =
    "CAD Production QC Shipping Materials Certificates Hallmarking After-sales Returns Costs Customs"
      .split(" ")
      .includes(page);
  return (
    <div className="panel flow">
      <div className="cap">
        <h2>{manual ? "Manual order" : entries.length + " records"}</h2>
        {!manual && (
          <select
            aria-label="Filter stage"
            value={filter}
            onChange={(e) => F(e.target.value)}
          >
            <option value="">All stages</option>
            {def[0].split(/[|,]/).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        <button
          className="primary"
          disabled={busy}
          onClick={() => (item ? edit(null) : newRecord())}
        >
          {item ? "Close ×" : manual ? "Create order" : "+ New record"}
        </button>
      </div>
      {amountIndex >= 0 && (
        <p>
          {page === "Credits" ? "Net balance" : "Total shown"} ·{" "}
          {gbp(
            page === "Credits"
              ? filtered.reduce(
                  (s, r) =>
                    s +
                    (r.fields[2] === "Issue" ? 1 : -1) * Number(r.fields[3]),
                  0,
                )
              : total(filtered, amountIndex),
          )}
        </p>
      )}
      {def && (
        <p style={{ color: "#746752", marginTop: 18 }}>
          {def[0].replaceAll("|", "　→　").replaceAll(",", " / ")}
        </p>
      )}
      {item && (
        <form className="record" key={item.id + item.revision} onSubmit={save}>
          {manual ? (
            <>
              {input("Customer name", "name")}
              {input("Email", "email", "", "email")}
              {input("Address", "address")}
              {pick(
                "Payment",
                "method",
                options(["Bank transfer", "Concierge"]),
              )}
              <label>
                Product
                <select
                  required
                  value={sku || ""}
                  onChange={(e) => choose(e.target.value)}
                >
                  {products
                    .filter((p) => p.active && p.stock)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {gbp(p.price)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Quantity
                <input
                  name="quantity"
                  type="number"
                  required
                  min="1"
                  max={Math.min(10, product?.stock || 0)}
                  defaultValue={1}
                />
              </label>
              {pick(
                "Metal",
                "metal",
                options(
                  ["14K", "18K"].flatMap((k) =>
                    ["white", "yellow", "rose"].map(
                      (c) => k + " " + c + " gold",
                    ),
                  ),
                ),
              )}
              {pick(
                "Size",
                "size",
                options(
                  product?.category === "Rings"
                    ? [..."HIJKLMNOPQRST"]
                    : product?.category === "Bracelets"
                      ? [15, 16, 17, 18, 19].map((x) => x + " cm")
                      : ["One size"],
                ),
              )}
              {["ring", "eternity"].includes(sku) && (
                <>
                  {pick("Origin", "origin", options(["Lab-grown", "Natural"]))}
                  {pick(
                    "Carat",
                    "carat",
                    options([
                      "0.25 ct",
                      "0.50 ct",
                      "0.70 ct",
                      "0.75 ct",
                      "1.00 ct",
                      "1.50 ct",
                      "2.00 ct",
                    ]),
                  )}
                </>
              )}
              <button className="primary" disabled={busy || !product}>
                Save order
              </button>
            </>
          ) : (
            <>
              {def.slice(1).map((spec, i) => {
                const [label, opts] = spec.split(":");
                const name = "v" + i;
                return opts
                  ? pick(label, name, options(opts.split(",")), item.fields[i])
                  : input(
                      label,
                      name,
                      item.fields[i],
                      label === "Email"
                        ? "email"
                        : /GBP|Weight|Carat|percent|Revision number/.test(label)
                          ? "number"
                          : "text",
                      i === 0 &&
                        item.revision > 0 &&
                        [
                          "Vendor invoices",
                          "Diamonds",
                          "Certificates",
                          "Announcements",
                        ].includes(page),
                    );
              })}
              {(required ||
                [
                  "Diamonds",
                  "Metal ledger",
                  "Procurement",
                  "Vendor invoices",
                ].includes(page)) &&
                pick(
                  "Order",
                  "job",
                  orders
                    .filter((o) => !["Cancelled", "Expired"].includes(o.status))
                    .map((o) => [o.id, code(o.id) + " · " + o.customer.name]),
                  item.order_id,
                  required,
                  !!item.revision && (page !== "Diamonds" || !!item.order_id),
                )}
              {[
                "Materials",
                "CAD",
                "Procurement",
                "Production",
                "Vendor invoices",
                "Metal ledger",
              ].includes(page) &&
                pick(
                  "Vendor",
                  "supplier",
                  vendors.map((v) => [v.id, v.fields[0]]),
                  item.vendor_id,
                  ["Procurement", "Vendor invoices", "Materials"].includes(
                    page,
                  ),
                  !!item.revision,
                )}
              <label>
                Due date (optional)
                <input type="date" name="due" defaultValue={item.due || ""} />
              </label>
              <label>
                Notes
                <input
                  name="notes"
                  maxLength="500"
                  defaultValue={item.fields.at(-1) || ""}
                />
              </label>
              <div className="cap">
                {next(page, item.stage).map((s) => (
                  <button className="primary" disabled={busy} key={s} value={s}>
                    {item.revision ? "Move to " + s : "Save · " + s}
                  </button>
                ))}
              </div>
            </>
          )}
        </form>
      )}
      {!manual &&
        filtered.map((r) => (
          <div className="line" key={r.id}>
            <div>
              <b>{r.fields[0]}</b>
              <p>
                {[
                  r.order_id && code(r.order_id),
                  vendor(r.vendor_id),
                  ...r.fields.slice(1),
                  r.due && "Due " + r.due,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <small>{r.stage}</small>
            </div>
            {next(page, r.stage).length > 0 && (
              <button
                disabled={busy}
                onClick={() => {
                  edit(r);
                  window.scrollTo(0, 0);
                }}
              >
                Review →
              </button>
            )}
          </div>
        ))}
      {!manual && !filtered.length && !item && (
        <div className="empty">No matching records.</div>
      )}
    </div>
  );
}
