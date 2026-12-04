import "server-only";
import { createHash } from "node:crypto";
import { query } from "@/lib/db";

export async function consumeRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const bucket = createHash("sha256").update(key).digest("hex");
  const result = await query<{ attempts: number }>(
    `INSERT INTO auth_rate_limits (bucket_key, window_started_at, attempts)
     VALUES ($1, now(), 1)
     ON CONFLICT (bucket_key) DO UPDATE SET
       attempts = CASE
         WHEN auth_rate_limits.window_started_at <= now() - ($2::bigint * interval '1 millisecond') THEN 1
         ELSE auth_rate_limits.attempts + 1
       END,
       window_started_at = CASE
         WHEN auth_rate_limits.window_started_at <= now() - ($2::bigint * interval '1 millisecond') THEN now()
         ELSE auth_rate_limits.window_started_at
       END,
       updated_at = now()
     RETURNING attempts`,
    [bucket, windowMs],
  );
  return Number(result.rows[0]?.attempts ?? limit + 1) <= limit;
}

export function clientAddress(request: Request): string {
  // x-real-ip must be overwritten by the trusted ingress proxy in production.
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
