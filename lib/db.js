// One database layer for both setups:
//   no DATABASE_URL -> PGlite, a real Postgres stored in ./data (nothing to install)
//   DATABASE_URL    -> your Supabase Postgres
import "server-only";
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { sampleGallery, sampleMenu, sampleReviews, sampleSettings } from "./seed.js";

async function connect() {
  const url = process.env.DATABASE_URL;
  let query;
  let exec;

  if (url) {
    console.log("[db] connecting to remote Postgres");
    const { default: postgres } = await import("postgres");
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    // prepare:false is required by Supabase's transaction pooler.
    const sql = postgres(url, {
      prepare: false,
      max: 2,
      idle_timeout: 10,
      max_lifetime: 60,
      connect_timeout: 10,
      ssl: local ? false : "require",
      onnotice: () => {},
    });
    query = async (text, params = []) => [...(await sql.unsafe(text, params))];
    exec = (text) => sql.unsafe(text);
  } else {
    if (process.env.VERCEL) throw new Error("Set DATABASE_URL when hosting online.");
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = path.join(process.cwd(), "data");
    await mkdir(dir, { recursive: true });
    const db = new PGlite(path.join(dir, "db"));
    query = async (text, params = []) => (await db.query(text, params)).rows;
    exec = (text) => db.exec(text);
  }

  let needsInit = true;
  if (url) {
    try {
      const existing = await Promise.race([
        query("select id from settings where id = 1"),
        new Promise((_, reject) => setTimeout(() => reject(new Error("DB connection timed out after 12s")), 12000)),
      ]);
      if (existing.length) needsInit = false;
      console.log("[db] remote Postgres ready, needsInit =", needsInit);
    } catch (err) {
      console.error("[db] initial check failed:", err?.message || err);
      if (err?.message?.includes("timed out")) throw err;
      needsInit = true;
    }
  }

  if (needsInit) {
    await exec(await readFile(path.join(process.cwd(), "db", "schema.sql"), "utf8"));

    // First run only: add the sample content.
    const cols = Object.keys(sampleSettings);
    const inserted = await query(
      `insert into settings (id, ${cols.join(", ")})
       values (1, ${cols.map((_, i) => `$${i + 1}`).join(", ")})
       on conflict (id) do nothing returning id`,
      Object.values(sampleSettings)
    );
    if (inserted.length) {
      for (const item of sampleMenu) {
        await query(
          "insert into menu_items (category, name, name_ml, description, price, image_url) values ($1,$2,$3,$4,$5,$6)",
          item
        );
      }
    }
    const [{ count: gCount }] = await query("select count(*)::int as count from gallery_items");
    if (gCount === 0) {
      for (const g of sampleGallery) {
        await query("insert into gallery_items (title, caption, image_url) values ($1,$2,$3)", g);
      }
    }
    const [{ count: rCount }] = await query("select count(*)::int as count from reviews");
    if (rCount === 0) {
      for (const r of sampleReviews) {
        await query("insert into reviews (author, quote, rating) values ($1,$2,$3)", r);
      }
    }
  }
  return query;
}

export async function query(text, params) {
  for (let attempt = 0; attempt < 2; attempt++) {
    // Kept on globalThis so hot reload does not open the local database twice.
    globalThis.__db ??= connect().catch((error) => {
      globalThis.__db = undefined;
      throw error;
    });
    const run = await globalThis.__db;
    try {
      return await Promise.race([
        run(text, params),
        new Promise((_, reject) => setTimeout(() => reject(new Error("DB query timed out after 15s")), 15000)),
      ]);
    } catch (error) {
      const transient =
        error?.message?.includes("timed out") ||
        error?.message?.includes("timeout") ||
        error?.code === "CONNECTION_CLOSED" ||
        error?.code === "CONNECT_TIMEOUT" ||
        error?.code === "ECONNRESET" ||
        error?.code === "ETIMEDOUT";
      if (transient) {
        globalThis.__db = undefined;
        if (attempt === 0) continue;
      }
      throw error;
    }
  }
}

export async function getSettings() {
  const [row] = await query("select * from settings where id = 1");
  return row ? { ...sampleSettings, ...row } : { ...sampleSettings };
}

export function getMenu() {
  return query("select * from menu_items order by category, id");
}

export function getGallery() {
  return query("select * from gallery_items order by id");
}

export function getReviews() {
  return query("select * from reviews order by id");
}

export async function ensureCarousel() {
  if (globalThis.__carouselReady) return;
  await query(
    `create table if not exists carousel_items (
      id serial primary key,
      title text not null default '',
      image_url text not null,
      sort_order int not null default 0
    )`
  );
  const [{ count }] = await query("select count(*)::int as count from carousel_items");
  if (count === 0) {
    const files = await readdir(path.join(process.cwd(), "public", "carousel")).catch(() => []);
    const images = files.filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f)).sort();
    for (let i = 0; i < images.length; i++) {
      await query("insert into carousel_items (title, image_url, sort_order) values ($1, $2, $3)", [
        `Photo ${i + 1}`,
        `/carousel/${encodeURIComponent(images[i])}`,
        i + 1,
      ]);
    }
  }
  globalThis.__carouselReady = true;
}

export async function getCarousel() {
  await ensureCarousel();
  return query("select * from carousel_items order by sort_order asc, id asc");
}
