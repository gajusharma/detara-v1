import postgres from "postgres";
import fs from "node:fs";
if (process.env.DATABASE_URL) {
  const sql = postgres(process.env.DATABASE_URL, {
    prepare: false,
    ssl: "require",
    max: 1,
  });
  try {
    if (
      !(await sql`select to_regclass('public.detara_demo_v1') as installed`)[0]
        .installed
    ) {
      await sql.unsafe(
        fs
          .readFileSync("setup.sql", "utf8")
          .replace(
            "commit;",
            "create table detara_demo_v1 (version int); alter table detara_demo_v1 enable row level security; commit;",
          ),
      );
    }
    if (
      !(await sql`select to_regclass('public.erp_records') as installed`)[0]
        .installed
    ) {
      await sql.begin(async (tx) => {
        await tx.unsafe(fs.readFileSync("patch.sql", "utf8"));
        await tx.unsafe(fs.readFileSync("erp.sql", "utf8"));
      });
    }
    if (!(await sql`select to_regclass('public.erp_documents') as installed`)[0].installed) await sql.begin(tx=>tx.unsafe(fs.readFileSync("erp/schema.sql","utf8")));
    if (process.env.ADMIN_USER_ID)
      await sql.begin(async (tx) => {
        await tx`insert into staff(uid) values(${process.env.ADMIN_USER_ID}) on conflict do nothing`;
      });
  } finally {
    await sql.end();
  }
}