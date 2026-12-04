import "server-only";
import { cookies } from "next/headers";
import { bearerToken, } from "@/lib/http";
import { verifyAccessToken } from "@/lib/auth";

export async function currentUser(request: Request) {
  const authorization = bearerToken(request);
  const cookieStore = await cookies();
  const token = authorization ?? cookieStore.get("vyro_access")?.value;
  if (!token) return null;
  try {
    return await verifyAccessToken(token);
  } catch {
    return null;
  }
}
