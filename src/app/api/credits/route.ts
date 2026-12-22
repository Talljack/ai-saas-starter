import { NextResponse } from "next/server";
import { getUserLedgerSnapshot } from "@/lib/credits/ledger";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    if (!isSupabaseConfigured()) {
      const demo = await getUserLedgerSnapshot("demo-user");
      return NextResponse.json({
        mode: "demo",
        ...demo,
      });
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const snapshot = await getUserLedgerSnapshot(user.id);
  return NextResponse.json({
    mode: "live",
    ...snapshot,
  });
}
