import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { hashClientIp } from "@/lib/ai/guardrails";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isResendConfigured } from "@/lib/supabase/config";

const subscribeSchema = z.object({
  email: z.string().email().max(160),
  locale: z.enum(["en", "zh"]).default("en"),
  source: z.string().max(40).default("homepage"),
});

export async function POST(request: Request) {
  if (!siteConfig.features.newsletter) {
    return NextResponse.json({ error: "Newsletter disabled." }, { status: 404 });
  }

  const ip = (request.headers.get("x-forwarded-for") || "127.0.0.1").split(",")[0].trim();
  const limit = checkRateLimit(`newsletter:${hashClientIp(ip)}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  const { email, locale, source } = parsed.data;
  const normalizedEmail = email.trim().toLowerCase();

  const admin = createAdminSupabaseClient();
  let isNewSubscriber = true;
  if (admin) {
    const { data: existing } = await admin
      .from("newsletter_subscribers")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (existing) {
      isNewSubscriber = false;
    } else {
      await admin.from("newsletter_subscribers").insert({
        email: normalizedEmail,
        locale,
        source,
      });
    }
  }

  // Only send Resend welcome email on brand-new inserts (prevents email-bombing duplicates)
  if (isNewSubscriber && isResendConfigured()) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY!);
      const from =
        process.env.RESEND_FROM_EMAIL?.trim() || siteConfig.brand.supportEmail;
      await resend.emails.send({
        from: `${siteConfig.brand.name} <${from}>`,
        to: normalizedEmail,
        subject:
          locale === "zh"
            ? `欢迎订阅 ${siteConfig.brand.name}`
            : `Welcome to ${siteConfig.brand.name}`,
        text:
          locale === "zh"
            ? `感谢订阅 ${siteConfig.brand.name}。我们会定期分享 AI SaaS 工程架构、支付稳定性与增长实战。如需退订，请直接回复此邮件。`
            : `Thanks for subscribing to ${siteConfig.brand.name}. We share practical notes on AI SaaS engineering, billing reliability, and growth. Reply anytime to unsubscribe.`,
      });
    } catch {
      // Do not fail subscription if email transport has a transient issue
    }
  }

  return NextResponse.json({ subscribed: true, email: normalizedEmail });
}
