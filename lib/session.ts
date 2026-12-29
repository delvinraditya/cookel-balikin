import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 hari

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET minimal 32 karakter");
  return new TextEncoder().encode(secret);
}

export const isAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const key = secretKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
});

export async function createSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}

export async function checkCredentials(username: string, password: string) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD_HASH } = process.env;
  const [salt, hash] = (ADMIN_PASSWORD_HASH ?? "").split(":");
  if (!ADMIN_USERNAME || !salt || !hash) {
    throw new Error("ADMIN_USERNAME atau ADMIN_PASSWORD_HASH belum diisi dengan benar");
  }
  const expected = Buffer.from(hash, "hex");
  // Selalu dihitung, supaya lama prosesnya tidak membocorkan username yang benar.
  const actual = (await promisify(scrypt)(password, Buffer.from(salt, "hex"), 64)) as Buffer;
  const passwordOk = actual.length === expected.length && timingSafeEqual(actual, expected);
  return passwordOk && username === ADMIN_USERNAME;
}
