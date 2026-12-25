import { NextResponse } from "next/server";
import { getConnectionSession } from "@/server/db/session-cookie";

export const runtime = "nodejs";

/** Checks whether a valid HttpOnly connection cookie exists (never returns URI). */
export async function GET() {
  const session = await getConnectionSession();

  if (!session) {
    return NextResponse.json(
      { connected: false, displayLabel: null, sessionKey: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      connected: true,
      displayLabel: session.displayLabel,
      sessionKey: session.sessionKey,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
