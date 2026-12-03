/**
 * Contact form delivery through Web3Forms (https://web3forms.com, free plan), which emails each
 * message to jobs@edkhoze.com. The access key is public by design: it can only send to that
 * one address. Spam protection is hCaptcha (Web3Forms' shared free site key) plus a honeypot.
 */
export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
export const WEB3FORMS_ACCESS_KEY = "8891b512-44cf-4399-ad32-ec93062b3ccb";
/** Web3Forms' shared hCaptcha site key for free plans. */
export const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

export const CONTACT_EMAIL = "jobs@edkhoze.com";
const TIMEOUT_MS = 15_000;

export type ContactMessage = { name: string; email: string; message: string };

export type SendResult =
  | { ok: true }
  | { ok: false; reason: "rate-limited" | "rejected" | "network" };

/** Send a message. Never throws: failures come back as a reason the form can explain. */
export async function sendContactMessage(
  msg: ContactMessage,
  captchaToken: string,
  botcheck: boolean,
): Promise<SendResult> {
  const body = new FormData();
  body.append("access_key", WEB3FORMS_ACCESS_KEY);
  body.append("subject", `New message from ${msg.name} via edkhoze.com`);
  body.append("from_name", "edkhoze.com contact form");
  body.append("name", msg.name);
  body.append("email", msg.email); // Web3Forms uses this as the Reply-To address
  body.append("message", msg.message);
  body.append("h-captcha-response", captchaToken);
  if (botcheck) body.append("botcheck", "on");

  try {
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      body,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 429) return { ok: false, reason: "rate-limited" };
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
    return res.ok && data?.success ? { ok: true } : { ok: false, reason: "rejected" };
  } catch {
    return { ok: false, reason: "network" };
  }
}

/** A mailto: link with the message pre-filled, offered if sending through the form fails. */
export function mailtoLink(msg: ContactMessage) {
  const subject = encodeURIComponent(`Contact from ${msg.name || "edkhoze.com"}`);
  const body = encodeURIComponent(
    msg.message ? `From: ${msg.name} (${msg.email})\n\n${msg.message}` : "",
  );
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}
