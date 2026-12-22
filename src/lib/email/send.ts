import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import { logEvent } from "@/lib/monitoring/logger";
import { isResendConfigured } from "@/lib/supabase/config";

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ sent: boolean }> {
  if (!isResendConfigured()) {
    return { sent: false };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY!);
    const from =
      process.env.RESEND_FROM_EMAIL?.trim() || siteConfig.brand.supportEmail;

    await resend.emails.send({
      from: `${siteConfig.brand.name} <${from}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });

    logEvent("info", "transactional_email_sent", {
      to: params.to,
      subject: params.subject,
    });
    return { sent: true };
  } catch (err) {
    logEvent("warn", "transactional_email_failed", {
      to: params.to,
      error: err instanceof Error ? err.message : "unknown",
    });
    return { sent: false };
  }
}
