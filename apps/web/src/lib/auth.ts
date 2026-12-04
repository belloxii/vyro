import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

const issuer = "https://vyro.app";
const audience = "vyro-api";
const accessTtlSeconds = 15 * 60;
const refreshTtlMs = 30 * 24 * 60 * 60 * 1000;

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(secret);
}

export function createRefreshToken(): string {
  return randomBytes(48).toString("base64url");
}

export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function refreshExpiry(): Date {
  return new Date(Date.now() + refreshTtlMs);
}

export async function createAccessToken(user: { id: string; email: string; username: string }): Promise<string> {
  return new SignJWT({ email: user.email, username: user.username })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user.id)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + accessTtlSeconds)
    .sign(secretKey());
}

export async function verifyAccessToken(token: string): Promise<{ id: string; email: string; username: string }> {
  const { payload } = await jwtVerify(token, secretKey(), { issuer, audience, algorithms: ["HS256"] });
  if (!payload.sub || typeof payload.email !== "string" || typeof payload.username !== "string") {
    throw new Error("Invalid access token claims");
  }
  return { id: payload.sub, email: payload.email, username: payload.username };
}

export const ACCESS_TOKEN_TTL_SECONDS = accessTtlSeconds;
