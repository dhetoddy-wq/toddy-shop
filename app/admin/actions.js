"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createResetToken,
  currentUser,
  endSession,
  hashPassword,
  hashToken,
  isAdmin,
  startSession,
  verifyPassword,
} from "@/lib/auth";
import { query } from "@/lib/db";
import { validCoords } from "@/lib/geo";

const text = (form, key, max = 300) => String(form.get(key) ?? "").trim().slice(0, max);
const emailOf = (form) => text(form, "email", 160).toLowerCase();

// Server actions can be called directly, so every change checks the login.
async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

const VALID_TABS = new Set(["overview", "menu", "gallery", "reviews", "location", "details", "account", "all"]);

function done(message, form, fallbackTab = "") {
  revalidatePath("/", "layout");
  const rawTab = form && typeof form.get === "function" ? String(form.get("tab") ?? "") : "";
  const tab = VALID_TABS.has(rawTab) ? rawTab : fallbackTab;
  const tabParam = VALID_TABS.has(tab) ? `&tab=${tab}` : "";
  redirect(`/admin?message=${message}${tabParam}`);
}

export async function login(form) {
  await new Promise((r) => setTimeout(r, 400));
  const email = emailOf(form);
  const password = String(form.get("password") ?? "");
  const [user] = await query("select id, password_hash from users where email = $1", [email]);
  if (!user || !verifyPassword(password, user.password_hash)) {
    redirect("/admin?mode=login&message=wrong");
  }
  await startSession(user.id);
  redirect("/admin");
}

export async function register(form) {
  const [{ count }] = await query("select count(*)::int as count from users");
  if (count > 0 && !(await isAdmin())) {
    redirect("/admin?mode=login&message=registration_closed");
  }
  const name = text(form, "name", 80);
  const email = emailOf(form);
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/admin?mode=register&message=bad_email");
  }
  if (password.length < 6) {
    redirect("/admin?mode=register&message=short_password");
  }
  if (password !== confirm) {
    redirect("/admin?mode=register&message=mismatch");
  }

  const [existing] = await query("select id from users where email = $1", [email]);
  if (existing) {
    redirect("/admin?mode=register&message=email_taken");
  }

  const [created] = await query(
    "insert into users (name, email, password_hash) values ($1, $2, $3) returning id",
    [name, email, hashPassword(password)]
  );
  await startSession(created.id);
  redirect("/admin?message=registered");
}

export async function logout() {
  await endSession();
  redirect("/admin?message=logged_out");
}

export async function requestPasswordReset(form) {
  const email = emailOf(form);
  const recoveryKey = String(form.get("recovery_key") ?? "");
  const expectedKey = process.env.ADMIN_PASSWORD;
  if (expectedKey && recoveryKey !== expectedKey) {
    redirect("/admin?mode=forgot&message=bad_recovery");
  }

  const [user] = await query("select id from users where email = $1", [email]);
  if (!user) {
    redirect("/admin?mode=forgot&message=bad_recovery");
  }

  const { token, tokenHash } = createResetToken();
  const expiresAt = Date.now() + 30 * 60 * 1000;
  await query(
    "insert into password_resets (user_id, token_hash, expires_at) values ($1, $2, $3)",
    [user.id, tokenHash, expiresAt]
  );

  redirect(`/admin?mode=reset&token=${encodeURIComponent(token)}`);
}

export async function changePassword(form) {
  const user = await currentUser();
  if (!user) redirect("/admin");

  const currentPassword = String(form.get("current_password") ?? "");
  const newPassword = String(form.get("new_password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  const [row] = await query("select id, password_hash from users where id = $1", [user.id]);
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    redirect("/admin?tab=account&message=wrong_current");
  }
  if (newPassword.length < 6) {
    redirect("/admin?tab=account&message=short_password");
  }
  if (newPassword !== confirm) {
    redirect("/admin?tab=account&message=mismatch");
  }

  await query("update users set password_hash = $1 where id = $2", [hashPassword(newPassword), user.id]);
  redirect("/admin?tab=account&message=password_updated");
}

export async function resetPassword(form) {
  const token = text(form, "token", 128);
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (!token) redirect("/admin?mode=forgot&message=invalid_token");
  if (password.length < 6) {
    redirect(`/admin?mode=reset&token=${encodeURIComponent(token)}&message=short_password`);
  }
  if (password !== confirm) {
    redirect(`/admin?mode=reset&token=${encodeURIComponent(token)}&message=mismatch`);
  }

  const [record] = await query(
    "select id, user_id, expires_at, used from password_resets where token_hash = $1",
    [hashToken(token)]
  );
  if (!record || record.used || Number(record.expires_at) <= Date.now()) {
    redirect("/admin?mode=forgot&message=invalid_token");
  }

  await query("update users set password_hash = $1 where id = $2", [hashPassword(password), record.user_id]);
  await query("update password_resets set used = true where id = $1", [record.id]);
  redirect("/admin?mode=login&message=reset_done");
}

export async function saveLocation(form) {
  await requireAdmin();
  const lat = Number(form.get("latitude") || NaN);
  const lng = Number(form.get("longitude") || NaN);
  if (!validCoords(lat, lng)) done("badlocation", form, "location");
  const rawMapUrl = text(form, "map_url", 500);
  const mapUrl = /^https?:\/\/[^\s]+$/i.test(rawMapUrl) ? rawMapUrl : "";
  await query(
    `update settings set latitude=$1, longitude=$2, location_confirmed=true,
     address=$3, landmark=$4, directions=$5, map_url=$6 where id=1`,
    [
      lat,
      lng,
      text(form, "address"),
      text(form, "landmark"),
      text(form, "directions", 1000),
      mapUrl,
    ]
  );
  done("location", form, "location");
}

export async function saveDetails(form) {
  await requireAdmin();
  const time = (key, fallback) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(text(form, key)) ? text(form, key) : fallback);
  const day = Number(form.get("closed_day"));
  await query(
    `update settings set name=$1, name_ml=$2, tagline=$3, story=$4, phone=$5, whatsapp=$6,
     open_time=$7, close_time=$8, closed_day=$9, announcement=$10, announcement_active=$11, hero_image=$12 where id=1`,
    [
      text(form, "name", 80) || "Our shop",
      text(form, "name_ml", 80),
      text(form, "tagline", 160),
      text(form, "story", 3000),
      text(form, "phone", 20),
      text(form, "whatsapp", 20),
      time("open_time", "11:00"),
      time("close_time", "20:00"),
      Number.isInteger(day) && day >= -1 && day <= 6 ? day : -1,
      text(form, "announcement", 240),
      form.get("announcement_active") === "on",
      imageUrlOf(form),
    ]
  );
  done("saved", form, "details");
}

const price = (form) => {
  const raw = text(form, "price");
  const value = Math.round(Number(raw));
  return raw && value >= 0 && value <= 100000 ? value : null;
};

const imageUrlOf = (form) => {
  const raw = text(form, "image_url", 500);
  if (!raw) return "";
  return /^(\/[^\s]+|https?:\/\/[^\s]+)$/i.test(raw) ? raw : "";
};

export async function addItem(form) {
  await requireAdmin();
  const name = text(form, "name", 80);
  if (name) {
    await query(
      "insert into menu_items (category, name, name_ml, description, price, available, image_url) values ($1,$2,$3,$4,$5,$6,$7)",
      [
        text(form, "category", 60) || "Specials",
        name,
        text(form, "name_ml", 80),
        text(form, "description"),
        price(form),
        form.get("available") === "on",
        imageUrlOf(form),
      ]
    );
  }
  done("saved", form, "menu");
}

export async function updateItem(form) {
  await requireAdmin();
  const name = text(form, "name", 80);
  await query(
    "update menu_items set category=$1, name=$2, name_ml=$3, description=$4, price=$5, available=$6, image_url=$7 where id=$8",
    [
      text(form, "category", 60) || "Specials",
      name || "Untitled item",
      text(form, "name_ml", 80),
      text(form, "description"),
      price(form),
      form.get("available") === "on",
      imageUrlOf(form),
      Number(form.get("id")) || 0,
    ]
  );
  done("saved", form, "menu");
}

export async function deleteItem(form) {
  await requireAdmin();
  await query("delete from menu_items where id=$1", [Number(form.get("id")) || 0]);
  done("saved", form, "menu");
}

export async function addGalleryItem(form) {
  await requireAdmin();
  const title = text(form, "title", 100);
  const imageUrl = imageUrlOf(form);
  if (title && imageUrl) {
    await query("insert into gallery_items (title, caption, image_url) values ($1,$2,$3)", [
      title,
      text(form, "caption", 250),
      imageUrl,
    ]);
  }
  done("saved", form, "gallery");
}

export async function updateGalleryItem(form) {
  await requireAdmin();
  const title = text(form, "title", 100);
  const imageUrl = imageUrlOf(form);
  if (title && imageUrl) {
    await query("update gallery_items set title=$1, caption=$2, image_url=$3 where id=$4", [
      title,
      text(form, "caption", 250),
      imageUrl,
      Number(form.get("id")) || 0,
    ]);
  }
  done("saved", form, "gallery");
}

export async function deleteGalleryItem(form) {
  await requireAdmin();
  await query("delete from gallery_items where id=$1", [Number(form.get("id")) || 0]);
  done("saved", form, "gallery");
}

export async function addReview(form) {
  await requireAdmin();
  const author = text(form, "author", 80);
  const quote = text(form, "quote", 400);
  const rating = Math.min(5, Math.max(1, Number(form.get("rating")) || 5));
  const imageUrl = imageUrlOf(form);
  if (author && quote) {
    await query("insert into reviews (author, quote, rating, image_url) values ($1,$2,$3,$4)", [
      author,
      quote,
      rating,
      imageUrl,
    ]);
  }
  done("saved", form, "reviews");
}

export async function updateReview(form) {
  await requireAdmin();
  const id = Number(form.get("id")) || 0;
  const author = text(form, "author", 80);
  const quote = text(form, "quote", 400);
  const rating = Math.min(5, Math.max(1, Number(form.get("rating")) || 5));
  const imageUrl = imageUrlOf(form);
  if (id && author && quote) {
    await query("update reviews set author=$1, quote=$2, rating=$3, image_url=$4 where id=$5", [
      author,
      quote,
      rating,
      imageUrl,
      id,
    ]);
  }
  done("saved", form, "reviews");
}

export async function deleteReview(form) {
  await requireAdmin();
  await query("delete from reviews where id=$1", [Number(form.get("id")) || 0]);
  done("saved", form, "reviews");
}
