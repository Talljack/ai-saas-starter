import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createUserApiKey,
  listUserApiKeys,
  revokeUserApiKey,
} from "@/lib/supabase/api-keys";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

const createSchema = z.object({
  name: z.string().min(1).max(60),
});

const deleteSchema = z.object({
  id: z.string().min(1).max(80),
});

async function resolveUserId(): Promise<string | null> {
  const user = await getAuthenticatedUser();
  if (user) return user.id;
  if (!isSupabaseConfigured()) return "demo-user";
  return null;
}

export async function GET() {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const keys = await listUserApiKeys(userId);
  return NextResponse.json({ keys });
}

export async function POST(request: Request) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Key name is required." }, { status: 400 });
  }

  try {
    const created = await createUserApiKey(userId, parsed.data.name);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create key." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Key id is required." }, { status: 400 });
  }

  const ok = await revokeUserApiKey(userId, parsed.data.id);
  return NextResponse.json({ revoked: ok });
}
