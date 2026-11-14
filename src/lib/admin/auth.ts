import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "meridian_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8;

interface AdminCredentials {
  username: string;
  password: string;
  secret: string;
  configured: boolean;
}

interface SessionPayload {
  sub: string;
  exp: number;
}

function credentials(): AdminCredentials {
  const username = process.env.ADMIN_USERNAME?.trim() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  return {
    username,
    password,
    secret,
    configured: Boolean(username && password && secret),
  };
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function adminConfigured(): boolean {
  return credentials().configured;
}

export function credentialsMatch(username: string, password: string): boolean {
  const config = credentials();
  if (!config.configured) return false;
  const userOk = safeEqual(username.trim(), config.username);
  const passwordOk = safeEqual(password, config.password);
  return userOk && passwordOk;
}

export function createSessionValue(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: username, exp: Date.now() + SESSION_TTL_MS } satisfies SessionPayload),
  ).toString("base64url");
  const signature = createHmac("sha256", credentials().secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySessionValue(value: string | undefined): boolean {
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  const expected = createHmac("sha256", credentials().secret)
    .update(payload)
    .digest("base64url");
  if (!safeEqual(signature, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionPayload;
    return typeof parsed.sub === "string" && typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionValue(store.get(ADMIN_COOKIE)?.value);
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
}

export async function setAdminCookie(username: string): Promise<void> {
  const store = await cookies();
  const requestHeaders = await headers();
  const secure = requestHeaders.get("x-forwarded-proto") === "https";
  store.set(ADMIN_COOKIE, createSessionValue(username), {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearAdminCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
