import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAccessToken, createRefreshToken, hashRefreshToken, refreshExpiry, ACCESS_TOKEN_TTL_SECONDS } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { isSecureRequest, jsonError } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  let body: unknown = {};
  try { body = await request.json(); } catch { /* native clients may send cookie-less body */ }
  const bodyToken = typeof body === "object" && body !== null && "refreshToken" in body && typeof body.refreshToken === "string" ? body.refreshToken : null;
  const token = cookieStore.get("vyro_refresh")?.value ?? bodyToken;
  if (!token || token.length > 256) return jsonError(401, "INVALID_REFRESH_TOKEN", "A valid refresh token is required");

  const nextRefresh = createRefreshToken();
  const nextHash = hashRefreshToken(nextRefresh);
  const user = await withTransaction(async client => {
    const found = await client.query<{ id: string; email: string; username: string; display_name: string; disabled_at: Date | null; session_id: string; expires_at: Date; revoked_at: Date | null }>(
      `SELECT u.id, u.email, u.username, u.display_name, u.disabled_at, s.id AS session_id, s.expires_at, s.revoked_at
       FROM auth_sessions s JOIN users u ON u.id = s.user_id
       WHERE s.refresh_token_hash = $1 FOR UPDATE OF s`,
      [hashRefreshToken(token)],
    );
    const row = found.rows[0];
    if (!row || row.revoked_at || row.expires_at <= new Date() || row.disabled_at) return null;
    const inserted = await client.query<{ id: string }>(
      "INSERT INTO auth_sessions (user_id, refresh_token_hash, expires_at) VALUES ($1, $2, $3) RETURNING id",
      [row.id, nextHash, refreshExpiry()],
    );
    await client.query("UPDATE auth_sessions SET revoked_at = now(), replaced_by_session_id = $2, last_used_at = now() WHERE id = $1", [row.session_id, inserted.rows[0].id]);
    return { id: row.id, email: row.email, username: row.username, displayName: row.display_name };
  });
  if (!user) return jsonError(401, "INVALID_REFRESH_TOKEN", "Refresh token is expired, revoked or invalid");

  const accessToken = await createAccessToken(user);
  const isMobile = request.headers.get("x-vyro-client") === "mobile";
  const response = NextResponse.json({ accessToken, tokenType: "Bearer", expiresIn: ACCESS_TOKEN_TTL_SECONDS, ...(isMobile ? { refreshToken: nextRefresh } : {}) });
  response.cookies.set("vyro_access", accessToken, { httpOnly: true, secure: isSecureRequest(request), sameSite: "lax", path: "/", maxAge: ACCESS_TOKEN_TTL_SECONDS });
  response.cookies.set("vyro_refresh", nextRefresh, { httpOnly: true, secure: isSecureRequest(request), sameSite: "strict", path: "/api/auth", maxAge: 30 * 24 * 60 * 60 });
  return response;
}
