import argon2 from "argon2";
import { NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { jsonError } from "@/lib/http";

export const runtime = "nodejs";
const schema = z.object({
  email: z.string().trim().email().max(254),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  displayName: z.string().trim().min(1).max(80),
  password: z.string().min(12).max(128),
}).strict();

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return jsonError(400, "INVALID_JSON", "Request body must be valid JSON"); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(400, "VALIDATION_ERROR", "Provide a valid email, username, display name and password of at least 12 characters");

  const { email, username, displayName, password } = parsed.data;
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
  try {
    const result = await query<{ id: string; email: string; username: string; display_name: string }>(
      `INSERT INTO users (email, username, display_name, password_hash)
       VALUES (lower($1), lower($2), $3, $4)
       RETURNING id, email, username, display_name`,
      [email, username, displayName, passwordHash],
    );
    const user = result.rows[0];
    return NextResponse.json({ user: { id: user.id, email: user.email, username: user.username, displayName: user.display_name } }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return jsonError(409, "ACCOUNT_EXISTS", "An account with that email or username already exists");
    }
    console.error("[auth.register]", error);
    return jsonError(500, "INTERNAL_ERROR", "Unable to create account");
  }
}
