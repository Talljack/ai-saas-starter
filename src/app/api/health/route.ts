import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { resolveAiModel } from "@/lib/ai/provider";
import {
  isResendConfigured,
  isStripeConfigured,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

export async function GET() {
  const ai = resolveAiModel();

  return NextResponse.json({
    status: "ok",
    brand: siteConfig.brand.name,
    timestamp: new Date().toISOString(),
    integrations: {
      supabase: isSupabaseConfigured(),
      supabaseAdmin: isSupabaseAdminConfigured(),
      stripe: isStripeConfigured(),
      resend: isResendConfigured(),
      aiProvider: ai.provider,
      aiModel: ai.modelId,
    },
  });
}
