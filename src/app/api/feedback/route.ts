import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { logEvent } from "@/lib/monitoring/logger";
import { isResendConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

const feedbackSchema = z.object({
  category: z.enum(["bug", "feature", "general"]).default("general"),
  message: z.string().min(4).max(2000),
  email: z.string().email().optional(),
});

export async function POST(request: Request) {
  if (!siteConfig.features.feedbackWidget) {
    return NextResponse.json({ error: "Feedback is disabled." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter at least 4 characters of feedback." },
      { status: 400 }
    );
  }

  const user = await getAuthenticatedUser();
  const sender = user?.email || parsed.data.email || "anonymous";

  logEvent("info", "user_feedback_received", {
    category: parsed.data.category,
    sender,
    length: parsed.data.message.length,
  });

  if (isResendConfigured()) {
    const adminRecipient =
      process.env.ADMIN_EMAILS?.split(",")[0]?.trim() ||
      siteConfig.brand.supportEmail;
    const from =
      process.env.RESEND_FROM_EMAIL?.trim() || siteConfig.brand.supportEmail;

    try {
      const resend = new Resend(process.env.RESEND_API_KEY!);
      await resend.emails.send({
        from: `${siteConfig.brand.name} <${from}>`,
        to: adminRecipient,
        subject: `[${parsed.data.category.toUpperCase()}] Feedback from ${sender}`,
        text: `From: ${sender}\nCategory: ${parsed.data.category}\n\n${parsed.data.message}`,
      });
    } catch {
      // non-blocking email notification
    }
  }

  return NextResponse.json({ received: true });
}
