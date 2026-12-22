import "server-only";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "./db";

const COOKIE = "admin_session";
const WEEK = 7 * 24 * 60 * 60;

export function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  // A default only while developing. A live site must set its own.
  return process.env.NODE_ENV === "development" ? "dev-secret-change-me" : null;
}

const sign = (value) => {
  const secret = sessionSecret();
  if (!secret) throw new Error("Set SESSION_SECRET or ADMIN_PASSWORD in environment.");
  return createHmac("sha256", secret).update(value).digest("hex");
};

const same = (a, b) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const derived = scryptSync(password, salt, 64).toString("hex");
  return same(derived, hash);
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function createResetToken() {
  const token = randomBytes(24).toString("hex");
  return { token, tokenHash: hashToken(token) };
}

export async function startSession(userId) {
  const expires = String(Date.now() + WEEK * 1000);
  const payload = `${userId}.${expires}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true" || Boolean(process.env.VERCEL),
    maxAge: WEEK,
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value || !sessionSecret()) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [userIdRaw, expires, signature] = parts;
  const payload = `${userIdRaw}.${expires}`;
  if (Number(expires) <= Date.now() || !same(signature, sign(payload))) return null;

  const userId = Number(userIdRaw);
  if (!Number.isInteger(userId) || userId <= 0) return null;
  const [user] = await query("select id, name, email, role from users where id = $1", [userId]);
  return user ?? null;
}

export async function isAdmin() {
  return Boolean(await currentUser());
}
