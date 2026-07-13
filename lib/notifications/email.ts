import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_ADDRESS =
  process.env.DIGEST_EMAIL_FROM || "LifeVault AI <onboarding@resend.dev>";

export type DigestEmailItem = {
  title: string;
  body: string;
};

function escapeHtml(s: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return s.replace(/[&<>"']/g, (c) => map[c]);
}

export async function sendDigestEmail(
  to: string,
  storeName: string,
  items: DigestEmailItem[],
): Promise<{ sent: boolean; reason?: string }> {
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping digest email send");
    return { sent: false, reason: "email not configured" };
  }
  if (items.length === 0) {
    return { sent: false, reason: "no items to notify" };
  }

  const listHtml = items
    .map(
      (i) =>
        `<li><strong>${escapeHtml(i.title)}</strong> — ${escapeHtml(i.body)}</li>`,
    )
    .join("");

  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to,
      subject: `LifeVault AI: ${items.length} item${items.length === 1 ? "" : "s"} need attention at ${storeName}`,
      html: `<p>Daily expiry summary for <strong>${escapeHtml(storeName)}</strong>:</p><ul>${listHtml}</ul>`,
    });
    return { sent: true };
  } catch (err) {
    console.error("Failed to send digest email", err);
    return { sent: false, reason: "send failed" };
  }
}
