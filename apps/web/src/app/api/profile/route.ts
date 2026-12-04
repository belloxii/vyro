import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/current-user";
import { query } from "@/lib/db";
import { jsonError } from "@/lib/http";

export const runtime = "nodejs";
const schema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  bio: z.string().trim().max(500).nullable().optional(),
}).strict().refine(value => Object.keys(value).length > 0);

export async function PATCH(request: Request) {
  const principal = await currentUser(request);
  if (!principal) return jsonError(401, "UNAUTHENTICATED", "Sign in to continue");
  let body: unknown;
  try { body = await request.json(); } catch { return jsonError(400, "INVALID_JSON", "Request body must be valid JSON"); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(400, "VALIDATION_ERROR", "Provide a display name and/or bio within the allowed limits");

  const { displayName, bio } = parsed.data;
  const result = await query<{ id: string; email: string; username: string; display_name: string; bio: string | null }>(
    `UPDATE users SET
       display_name = COALESCE($2, display_name),
       bio = CASE WHEN $3::boolean THEN $4::text ELSE bio END,
       updated_at = now()
     WHERE id = $1 AND disabled_at IS NULL
     RETURNING id, email, username, display_name, bio`,
    [principal.id, displayName ?? null, bio !== undefined, bio ?? null],
  );
  const user = result.rows[0];
  if (!user) return jsonError(404, "USER_NOT_FOUND", "Account was not found");
  return NextResponse.json({ user: { id: user.id, email: user.email, username: user.username, displayName: user.display_name, bio: user.bio } });
}
