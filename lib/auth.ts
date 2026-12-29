import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// One password (LIFE_PASSWORD) and one session cover both /life and /admin.
const COOKIE = "pa1_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds

const sha = (s: string) => createHash("sha256").update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

// Signed with the password itself, so changing it signs every device out.
const sign = (expires: string, password: string) =>
  createHmac("sha256", password).update(`session:${expires}`).digest("hex");

export function checkPassword(input: string) {
  const password = process.env.LIFE_PASSWORD;
  return !!password && same(input, password);
}

export async function startSession() {
  const expires = String(Date.now() + MAX_AGE * 1000);
  const value = `${expires}.${sign(expires, process.env.LIFE_PASSWORD!)}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isSignedIn() {
  const session = (await cookies()).get(COOKIE)?.value;
  const password = process.env.LIFE_PASSWORD;
  if (!password || !session) return false;
  const [expires, signature = ""] = session.split(".");
  return same(signature, sign(expires, password)) && Number(expires) > Date.now();
}

/**
 * Whether a request carries the API key (MUSE_API_KEY), which lets apps like Muse
 * in without the password. A short key could be guessed, so it is refused.
 */
export function hasApiKey(request: Request) {
  const key = process.env.MUSE_API_KEY;
  const given = /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  return !!key && key.length >= 32 && !!given && same(given, key);
}
