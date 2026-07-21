import { Resend } from "resend";

function getResend() {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
}) {
  const resend = getResend();
  const from = process.env.FROM_EMAIL ?? "FrameDeck <onboarding@resend.dev>";

  if (!resend) {
    console.info("[email:dev]", input.subject, "→", input.to);
    return { id: "dev-skip" };
  }

  const result = await resend.emails.send({
    from,
    to: input.to,
    subject: input.subject,
    html: input.html,
  });

  return result;
}

export function welcomeEmailHtml(name: string) {
  return `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:520px;margin:0 auto;color:#111">
      <h1 style="font-family:Georgia,serif;font-weight:400">Welcome to FrameDeck</h1>
      <p>Hi ${name},</p>
      <p>Your workspace is ready. Upload a shoot, create a share link, and let clients approve without logging in.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard">Open dashboard</a></p>
    </div>
  `;
}

export function activityDigestHtml(input: {
  ownerName: string;
  galleryName: string;
  count: number;
  shareUrl: string;
}) {
  return `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:520px;margin:0 auto;color:#111">
      <h1 style="font-family:Georgia,serif;font-weight:400">Client activity</h1>
      <p>Hi ${input.ownerName},</p>
      <p>Clients acted on <strong>${input.count}</strong> items in <strong>${input.galleryName}</strong>.</p>
      <p><a href="${input.shareUrl}">Open share</a></p>
    </div>
  `;
}

export function zipReadyEmailHtml(input: {
  guestName?: string;
  downloadUrl: string;
  galleryName: string;
}) {
  return `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:520px;margin:0 auto;color:#111">
      <h1 style="font-family:Georgia,serif;font-weight:400">Your download is ready</h1>
      <p>Hi ${input.guestName ?? "there"},</p>
      <p>Your approved files from <strong>${input.galleryName}</strong> are ready.</p>
      <p><a href="${input.downloadUrl}">Download zip</a> (link expires in 24 hours)</p>
    </div>
  `;
}

export function shareExpiringEmailHtml(input: {
  ownerName: string;
  galleryName: string;
  expiresAt: string;
  shareUrl: string;
}) {
  return `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:520px;margin:0 auto;color:#111">
      <h1 style="font-family:Georgia,serif;font-weight:400">Share expiring soon</h1>
      <p>Hi ${input.ownerName},</p>
      <p>Your share for <strong>${input.galleryName}</strong> expires on ${input.expiresAt}.</p>
      <p><a href="${input.shareUrl}">Manage share</a></p>
    </div>
  `;
}
