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
    if (process.env.ADMIN_USER_ID)
      await sql.begin(async (tx) => {
        await tx`delete from staff where uid<>${process.env.ADMIN_USER_ID}`;
        await tx`insert into staff(uid) values(${process.env.ADMIN_USER_ID}) on conflict do nothing`;
      });
  } finally {
    await sql.end();
  }
}
