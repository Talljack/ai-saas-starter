import { NextResponse } from "next/server";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { logEvent } from "@/lib/monitoring/logger";

const errorSchema = z.object({
  message: z.string().min(1).max(1000),
  digest: z.string().max(120).optional(),
  path: z.string().max(240).optional(),
});

export async function POST(request: Request) {
  if (!siteConfig.monitoring.clientErrorReporting) {
    return NextResponse.json({ recorded: false }, { status: 204 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = errorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid error payload." }, { status: 400 });
  }

  logEvent("error", "client_runtime_error", {
    message: parsed.data.message,
    digest: parsed.data.digest ?? null,
    path: parsed.data.path ?? null,
    userAgent: request.headers.get("user-agent") ?? null,
  });

  return NextResponse.json({ recorded: true });
}
