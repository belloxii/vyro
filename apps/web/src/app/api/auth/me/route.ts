import { NextResponse } from "next/server";
import { currentUser } from "@/lib/current-user";
import { query } from "@/lib/db";
import { jsonError } from "@/lib/http";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const principal = await currentUser(request);
  if (!principal) return jsonError(401, "UNAUTHENTICATED", "Sign in to continue");
  const result = await query<{ id: string; email: string; username: string; display_name: string; bio: string | null; avatar_object_key: string | null; created_at: Date }>(
    "SELECT id, email, username, display_name, bio, avatar_object_key, created_at FROM users WHERE id = $1 AND disabled_at IS NULL",
    [principal.id],
  );
  const user = result.rows[0];
  if (!user) return jsonError(401, "UNAUTHENTICATED", "Account is unavailable");
  return NextResponse.json({ user: { id: user.id, email: user.email, username: user.username, displayName: user.display_name, bio: user.bio, avatarObjectKey: user.avatar_object_key, createdAt: user.created_at } });
}
