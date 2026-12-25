import { NextResponse } from "next/server";
import { clearConnectionSession } from "@/server/db/session-cookie";

export const runtime = "nodejs";

/** Clears the HttpOnly connection session cookie. */
export async function POST() {
  await clearConnectionSession();
  return NextResponse.json(
    { connected: false },
    { headers: { "Cache-Control": "no-store" } }
  );
}
