import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Spam guard for the enquiry form (added 4 Dec 2026 after a bot sent an all-junk enquiry with a blank PDF).
 *
 * The form asks the server for a signed timestamp when it loads. On submit the server checks the signature and
 * that at least MIN_FILL_MS has passed: bots that post straight to the endpoint have no valid token, and bots that
 * load the page and submit at once are too fast. Works with the honeypot field in ContactForm.
 *
 * Secret: CONTACT_FORM_SECRET if set, otherwise RESEND_API_KEY (already set in Vercel), so no new env var is needed.
 * Server-only: never import this from a client component.
 */
export const MIN_FILL_MS = 4_000;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

const secret = () => process.env.CONTACT_FORM_SECRET || process.env.RESEND_API_KEY || "vgis-local-dev";
const sign = (ts: string) => createHmac("sha256", secret()).update(`vgis-form:${ts}`).digest("base64url");

export function createFormToken(now = Date.now()): string {
  const ts = String(now);
  return `${ts}.${sign(ts)}`;
}

export type TokenCheck = "ok" | "missing" | "invalid" | "too-fast" | "expired";

export function checkFormToken(token: string, now = Date.now()): TokenCheck {
  if (!token) return "missing";
  const [ts, sig] = token.split(".");
  if (!ts || !sig || !/^\d{10,16}$/.test(ts)) return "invalid";
  const expected = Buffer.from(sign(ts));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return "invalid";
  const age = now - Number(ts);
  if (age < MIN_FILL_MS) return "too-fast";
  if (age > MAX_AGE_MS) return "expired";
  return "ok";
}
