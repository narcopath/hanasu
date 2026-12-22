// Shared by the license CLI tools. Uses WebCrypto, the same API the browser uses to verify, so a
// key signed here is verified there byte for byte.

const subtle = globalThis.crypto.subtle;
const PREFIX = 'HANASU1';

export function toBase64Url(bytes) {
  return Buffer.from(bytes).toString('base64url');
}

/** @returns {Promise<{ publicJwk: JsonWebKey, privateJwk: JsonWebKey }>} */
export async function generateKeyPair() {
  const pair = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ]);
  return {
    publicJwk: await subtle.exportKey('jwk', pair.publicKey),
    privateJwk: await subtle.exportKey('jwk', pair.privateKey),
  };
}

/**
 * @param {{ id: string, plan?: 'pro', issued: number, expires: number | null, name?: string }} fields
 * @param {JsonWebKey} privateJwk
 * @returns {Promise<string>}
 */
export async function signLicense(fields, privateJwk) {
  const payload = {
    v: 1,
    id: fields.id,
    plan: fields.plan ?? 'pro',
    issued: fields.issued,
    expires: fields.expires,
  };
  if (fields.name) payload.name = fields.name;
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signed = `${PREFIX}.${body}`;
  const key = await subtle.importKey(
    'jwk',
    privateJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
  const signature = await subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    new TextEncoder().encode(signed),
  );
  return `${signed}.${toBase64Url(new Uint8Array(signature))}`;
}

export function newLicenseId() {
  return `HN-${toBase64Url(globalThis.crypto.getRandomValues(new Uint8Array(9)))}`;
}
