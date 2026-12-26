/**
 * Contact-form emailing. Two free options, checked in this order:
 *
 * 1. EmailJS (the old portfolio's setup, free tier) — set EMAILJS_SERVICE_ID,
 *    EMAILJS_TEMPLATE_ID and EMAILJS_PUBLIC_KEY (same values as the old
 *    site's VITE_EMAILJS_* variables). Sends via the EmailJS REST API.
 * 2. Resend (free tier: https://resend.com) — set RESEND_API_KEY.
 *
 * Honest degradation: if neither is configured, this returns
 * { sent: false, reason: "no-api-key" } and NO email is claimed sent.
 * The message is always saved to the database first and is visible in
 * the admin inbox either way.
 */
export async function sendContactEmail(input: {
  name: string;
  email: string;
  subject: string;
  body: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const emailjs = await sendViaEmailJs(input);
  if (emailjs) return emailjs;
  return sendViaResend(input);
}

async function sendViaEmailJs(input: {
  name: string;
  email: string;
  subject: string;
  body: string;
}): Promise<{ sent: boolean; reason?: string } | null> {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  if (!serviceId || !templateId || !publicKey) return null;

  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          from_name: input.name,
          from_email: input.email,
          reply_to: input.email,
          subject: input.subject || "New portfolio message",
          message: input.body,
          to_email: process.env.CONTACT_EMAIL_TO || "alamnoushad081@gmail.com",
        },
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("EmailJS email failed:", res.status, detail);
      return { sent: false, reason: `emailjs-${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("EmailJS email error:", err);
    return { sent: false, reason: "network-error" };
  }
}

async function sendViaResend(input: {
  name: string;
  email: string;
  subject: string;
  body: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { sent: false, reason: "no-api-key" };

  const to = process.env.CONTACT_EMAIL_TO || "alamnoushad081@gmail.com";
  const from = process.env.CONTACT_EMAIL_FROM || "Portfolio <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: input.email,
        subject: input.subject ? `[Portfolio] ${input.subject}` : "[Portfolio] New message",
        text: `Name: ${input.name}\nEmail: ${input.email}\n\n${input.body}`,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("Resend email failed:", res.status, detail);
      return { sent: false, reason: `resend-${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("Resend email error:", err);
    return { sent: false, reason: "network-error" };
  }
}
