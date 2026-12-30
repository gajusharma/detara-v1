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
await db.exec("reset role");
await db.exec(fs.readFileSync("patch.sql", "utf8"));
await db.exec(fs.readFileSync("erp.sql", "utf8"));
const uid = (id) => db.exec("set role authenticated;set test.uid='" + id + "'");
const job = crypto.randomUUID();
const manual = () =>
  db.query("select erp_manual($1,$2,$3,'Concierge')", [
    job,
    JSON.stringify({
      name: "Local QA",
      email: "qa@example.com",
      address: "Sample address",
    }),
    JSON.stringify([
      {
        id: "ring",
        metal: "14K white gold",
        price: 1290,
        qty: 1,
        size: "M",
        carat: "1.00 ct",
        origin: "Natural",
      },
    ]),
  ]);
await uid(u);
await assert.rejects(manual(), /Staff only/);
await uid(v);
await manual();
const save = async (module, vals, st, r, link = job, supplier = null) =>
  (
    await db.query("select * from erp_save($1,$2,$3,$4,$5,$6,$7,null)", [
      r?.id || crypto.randomUUID(),
      module,
      JSON.stringify([...vals, ""]),
      st,
      r?.revision || 0,
      link,
      supplier,
    ])
  ).rows[0];
const prod = (st, r) =>
  save("Production", ["Atelier", "Single manufacturer"], st, r);
await assert.rejects(prod("Scheduled"), /payment/);
await db.query("select change_order($1,'Paid','QA123')", [job]);
await assert.rejects(
  db.query("select change_order($1,'Shipped')", [job]),
  /shipping/,
);
let p = await prod("Scheduled");
let cad = (st, r) => save("CAD", ["Designer", "1", "REF"], st, r);
let c = await cad("Assigned");
await assert.rejects(prod("Casting", p), /Approve CAD/);
for (const st of ["In review", "Revision", "In review", "Approved"])
  c = await cad(st, c);
const stale = p;
for (const st of ["Casting", "Setting", "Polishing", "Finished"])
  p = await prod(st, p);
await assert.rejects(prod("Casting", stale), /changed/);
const ship = (st, r) =>
  save("Shipping", ["Post", "TEST", "Checked", "Confirmed"], st, r);
let a = await ship("Packing");
await assert.rejects(ship("Shipped", a), /QC/);
let qc = (st, r, check = "Verified") =>
  save("QC", ["Tester", "QA", check, "Verified", "Verified"], st, r);
let q = await qc("Inspection");
await assert.rejects(qc("Passed", q, "Failed"), /checks/);
for (const st of ["Rework", "Inspection", "Passed"]) q = await qc(st, q);
a = await ship("Shipped", a);
a = await ship("Delivered", a);
assert.equal(
  (await db.query("select status from orders")).rows[0].status,
  "Delivered",
);
await uid(u);
assert.equal((await db.query("select * from erp_events")).rows.length, 0);
await assert.rejects(prod("Scheduled"), /Staff/);
console.log(
  "PASS manual order, staff, payment, CAD revision, concurrency, QC rework, shipping and privacy",
);
await uid(v);
const modules = JSON.parse(fs.readFileSync("app/admin/modules.json"));
const vendor = await save(
  "Vendors",
  ["Atelier", "Metal", "qa@example.com", "GBP"],
  "Active",
  null,
  null,
);
for (const [kind, [stages, ...specs]] of Object.entries(modules)) {
  if (["Vendors", "Production", "CAD", "Shipping", "QC"].includes(kind))
    continue;
  const vals = specs.map((x) =>
    x.includes(":")
      ? x.split(":")[1].split(",")[0]
      : x === "Email"
        ? "qa@example.com"
        : /Carat|Weight|percent|GBP/.test(x)
          ? "10"
          : "test",
  );
  let rec;
  for (const stage of stages.split("|")) {
    rec = await save(kind, vals, stage.split(",")[0], rec, job, vendor.id);
    assert.equal(rec.stage, stage.split(",")[0]);
    if (kind === "Announcements" && stage === "Published")
      assert.equal(
        (await db.query("select live_announcement() as msg")).rows[0].msg,
        "test",
      );
  }
}
await assert.rejects(
  save(
    "Credits",
    ["second", "qa@example.com", "Redeem", "11"],
    "Recorded",
    null,
    null,
  ),
  /Insufficient/,
);
console.log(
  "PASS",
  Object.keys(modules).length,
  "workflows and overdraw protection",
);
