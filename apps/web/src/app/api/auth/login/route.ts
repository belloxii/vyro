import argon2 from "argon2";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAccessToken, createRefreshToken, hashRefreshToken, refreshExpiry, ACCESS_TOKEN_TTL_SECONDS } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { isSecureRequest, jsonError } from "@/lib/http";
import { clientAddress, consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
const schema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) }).strict();

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return jsonError(400, "INVALID_JSON", "Request body must be valid JSON"); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(400, "VALIDATION_ERROR", "Email and password are required");
  const allowed = await consumeRateLimit(`login:${clientAddress(request)}:${parsed.data.email.toLowerCase()}`, 10, 15 * 60 * 1000);
  if (!allowed) return jsonError(429, "RATE_LIMITED", "Too many sign-in attempts. Try again later.");

  const result = await query<{ id: string; email: string; username: string; display_name: string; password_hash: string; disabled_at: Date | null }>(
    "SELECT id, email, username, display_name, password_hash, disabled_at FROM users WHERE email = lower($1) LIMIT 1",
    [parsed.data.email],
  );
  const user = result.rows[0];
  if (!user || user.disabled_at || !(await argon2.verify(user.password_hash, parsed.data.password))) {
    return jsonError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
  }

  const refreshToken = createRefreshToken();
  const refreshTokenHash = hashRefreshToken(refreshToken);
  const expiresAt = refreshExpiry();
  await withTransaction(async client => {
    await client.query("INSERT INTO auth_sessions (user_id, refresh_token_hash, expires_at) VALUES ($1, $2, $3)", [user.id, refreshTokenHash, expiresAt]);
    await client.query("UPDATE users SET last_login_at = now() WHERE id = $1", [user.id]);
  });
  const accessToken = await createAccessToken(user);
  const isMobile = request.headers.get("x-vyro-client") === "mobile";
  const response = NextResponse.json({
    user: { id: user.id, email: user.email, username: user.username, displayName: user.display_name },
    accessToken,
    tokenType: "Bearer",
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    ...(isMobile ? { refreshToken } : {}),
  });
  response.cookies.set("vyro_access", accessToken, { httpOnly: true, secure: isSecureRequest(request), sameSite: "lax", path: "/", maxAge: ACCESS_TOKEN_TTL_SECONDS });
  response.cookies.set("vyro_refresh", refreshToken, { httpOnly: true, secure: isSecureRequest(request), sameSite: "strict", path: "/api/auth", maxAge: 30 * 24 * 60 * 60 });
  return response;
}
