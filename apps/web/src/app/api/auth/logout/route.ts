import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hashRefreshToken } from "@/lib/auth";
import { query } from "@/lib/db";
import { jsonError, isSecureRequest } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get("vyro_refresh")?.value;
  let body: unknown = {};
  try { body = await request.json(); } catch { /* cookie-based web logout may have no body */ }
  const bodyToken = typeof body === "object" && body !== null && "refreshToken" in body && typeof body.refreshToken === "string" ? body.refreshToken : null;
  const token = cookieToken ?? bodyToken;
  if (token) await query("UPDATE auth_sessions SET revoked_at = now() WHERE refresh_token_hash = $1 AND revoked_at IS NULL", [hashRefreshToken(token)]);
  const response = NextResponse.json({ success: true });
  response.cookies.set("vyro_access", "", { httpOnly: true, secure: isSecureRequest(request), sameSite: "lax", path: "/", maxAge: 0 });
  response.cookies.set("vyro_refresh", "", { httpOnly: true, secure: isSecureRequest(request), sameSite: "strict", path: "/api/auth", maxAge: 0 });
  return response;
}
