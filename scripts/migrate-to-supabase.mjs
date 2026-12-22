import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import postgres from "postgres";

const cwd = process.cwd();
const dbUrl = process.env.DATABASE_URL?.trim();
if (!dbUrl) {
  console.error("ERROR: DATABASE_URL is not set. Add your Supabase Transaction pooler URL to .env.local first.");
  process.exit(1);
}

const localDbDir = path.join(cwd, "data", "db");
if (!existsSync(localDbDir)) {
  console.error("ERROR: Local database ./data/db not found. Nothing to migrate.");
  process.exit(1);
}

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "images";

async function uploadLocalAssetIfNeeded(url) {
  if (!url || !url.startsWith("/uploads/") || !supabaseUrl || !supabaseKey) {
    return url;
  }
  const rel = url.replace(/^\/+/, "");
  const filePath = path.join(cwd, "public", rel);
  if (!existsSync(filePath)) return url;

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
  const filename = path.basename(filePath);
  const buffer = await readFile(filePath);

  const res = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${filename}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${supabaseKey}`,
      apikey: supabaseKey,
      "Content-Type": contentType,
      "x-upsert": "true",
    },
    body: buffer,
  });

  if (!res.ok) {
    throw new Error(`Failed to upload ${url} to Supabase Storage: ${res.status} ${await res.text()}`);
  }
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${filename}`;
}

async function main() {
  console.log("Reading local database from ./data/db ...");
  const local = new PGlite(localDbDir);

  const settings = (await local.query("select * from settings where id = 1")).rows;
  const menuItems = (await local.query("select * from menu_items order by id asc")).rows;
  const galleryItems = (await local.query("select * from gallery_items order by id asc")).rows;
  const reviews = (await local.query("select * from reviews order by id asc")).rows;
  const users = (await local.query("select * from users order by id asc")).rows;

  console.log(
    `Found: ${settings.length} settings, ${menuItems.length} menu items, ${galleryItems.length} gallery photos, ${reviews.length} reviews, ${users.length} users.`
  );

  if (settings[0]?.hero_image) {
    settings[0].hero_image = await uploadLocalAssetIfNeeded(settings[0].hero_image);
  }
  for (const item of menuItems) {
    item.image_url = await uploadLocalAssetIfNeeded(item.image_url);
  }
  for (const g of galleryItems) {
    g.image_url = await uploadLocalAssetIfNeeded(g.image_url);
  }

  console.log("Connecting to Supabase Postgres ...");
  const isLocalTarget = /@(localhost|127\.0\.0\.1)[:/]/.test(dbUrl);
  const sql = postgres(dbUrl, {
    prepare: false,
    max: 1,
    ssl: isLocalTarget ? false : "require",
    onnotice: () => {},
  });

  try {
    const schema = await readFile(path.join(cwd, "db", "schema.sql"), "utf8");
    await sql.unsafe(schema);

    await sql.begin(async (tx) => {
      if (settings.length) {
        const s = settings[0];
        const cols = Object.keys(s);
        const vals = Object.values(s);
        const updates = cols.filter((c) => c !== "id").map((c) => `${c} = excluded.${c}`).join(", ");
        await tx.unsafe(
          `insert into settings (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) on conflict (id) do update set ${updates}`,
          vals
        );
      }

      await tx.unsafe("delete from menu_items");
      for (const m of menuItems) {
        await tx.unsafe(
          "insert into menu_items (id, category, name, name_ml, description, price, available, image_url) values ($1,$2,$3,$4,$5,$6,$7,$8)",
          [m.id, m.category, m.name, m.name_ml, m.description, m.price, m.available, m.image_url]
        );
      }

      await tx.unsafe("delete from gallery_items");
      for (const g of galleryItems) {
        await tx.unsafe(
          "insert into gallery_items (id, title, caption, image_url) values ($1,$2,$3,$4)",
          [g.id, g.title, g.caption, g.image_url]
        );
      }

      await tx.unsafe("delete from reviews");
      for (const r of reviews) {
        await tx.unsafe(
          "insert into reviews (id, author, quote, rating) values ($1,$2,$3,$4)",
          [r.id, r.author, r.quote, r.rating]
        );
      }

      for (const u of users) {
        await tx.unsafe(
          `insert into users (id, name, email, password_hash, role, created_at)
           values ($1,$2,$3,$4,$5,$6)
           on conflict (email) do update set name = excluded.name, password_hash = excluded.password_hash, role = excluded.role`,
          [u.id, u.name, u.email, u.password_hash, u.role, u.created_at]
        );
      }

      for (const table of ["menu_items", "gallery_items", "reviews", "users"]) {
        await tx.unsafe(
          `select setval(pg_get_serial_sequence('${table}', 'id'), coalesce((select max(id) from ${table}), 1), (select count(*) > 0 from ${table}))`
        );
      }
    });

    console.log("Migration complete! All local data and image references are now in Supabase.");
  } finally {
    await sql.end();
    await local.close();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
