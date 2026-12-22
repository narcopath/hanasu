/**
 * Offline license keys. A key is `HANASU1.<payload>.<signature>` where the payload is base64url
 * JSON and the signature is ECDSA P-256 over the text `HANASU1.<payload>`. The app only holds the
 * public key, so a key can be checked without a server but cannot be forged without the private
 * key. This keeps honest customers honest; it is not copy protection (see docs/MONETIZATION.md).
 */

export const LICENSE_PREFIX = 'HANASU1';

export interface LicensePayload {
  v: 1;
  /** Unique license id, useful for support and revocation lists. */
  id: string;
  plan: 'pro';
  /** Epoch ms the license was issued. */
  issued: number;
  /** Epoch ms it stops working, or null for a lifetime license. */
  expires: number | null;
  /** Optional label such as the buyer's name or order number. */
  name?: string;
}

export type LicenseFailure = 'format' | 'signature' | 'expired' | 'unsupported';
export type LicenseCheck =
  { ok: true; payload: LicensePayload } | { ok: false; reason: LicenseFailure };

export function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) return null;
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(binary, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

function isPayload(v: unknown): v is LicensePayload {
  if (typeof v !== 'object' || v === null) return false;
  const p = v as Record<string, unknown>;
  return (
    p.v === 1 &&
    typeof p.id === 'string' &&
    p.id.length > 0 &&
    p.plan === 'pro' &&
    typeof p.issued === 'number' &&
    (p.expires === null || typeof p.expires === 'number') &&
    (p.name === undefined || typeof p.name === 'string')
  );
}

/** Split and decode without checking the signature. Used to give clear format errors. */
export function parseLicense(
  token: string,
): { signed: string; payload: LicensePayload; signature: Uint8Array } | null {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || parts[0] !== LICENSE_PREFIX) return null;
  const [prefix, body, sig] = parts as [string, string, string];
  const payloadBytes = fromBase64Url(body);
  const signature = fromBase64Url(sig);
  if (!payloadBytes || !signature || signature.length !== 64) return null;
  try {
    const payload: unknown = JSON.parse(new TextDecoder().decode(payloadBytes));
    return isPayload(payload) ? { signed: `${prefix}.${body}`, payload, signature } : null;
  } catch {
    return null;
  }
}

export async function verifyLicense(
  token: string,
  publicKey: JsonWebKey,
  now: number,
  subtle: SubtleCrypto = globalThis.crypto.subtle,
): Promise<LicenseCheck> {
  const parsed = parseLicense(token);
  if (!parsed) return { ok: false, reason: 'format' };
  let valid = false;
  try {
    const key = await subtle.importKey(
      'jwk',
      publicKey,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify'],
    );
    valid = await subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      parsed.signature,
      new TextEncoder().encode(parsed.signed),
    );
  } catch {
    return { ok: false, reason: 'unsupported' };
  }
  if (!valid) return { ok: false, reason: 'signature' };
  if (parsed.payload.expires !== null && parsed.payload.expires <= now) {
    return { ok: false, reason: 'expired' };
  }
  return { ok: true, payload: parsed.payload };
}

export const LICENSE_MESSAGES: Record<LicenseFailure, string> = {
  format:
    'That does not look like a Hanasu license key. Paste the whole key, starting with HANASU1.',
  signature: 'That key is not valid for this app. Check that it was copied completely.',
  expired: 'That license has expired.',
  unsupported:
    'This browser cannot check license keys. Try a current Chrome, Edge, Safari or Firefox.',
};
