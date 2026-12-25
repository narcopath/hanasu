// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  generateKeyPair,
  newLicenseId,
  signLicense,
  toBase64Url,
} from '../../tools/license-core.mjs';
import {
  LICENSE_MESSAGES,
  fromBase64Url,
  parseLicense,
  toBase64Url as encode,
  verifyLicense,
} from './license';

const NOW = 1_800_000_000_000;

async function setup() {
  const pair = await generateKeyPair();
  const token = await signLicense(
    { id: 'HN-test', issued: NOW - 1000, expires: null, name: 'Order 1' },
    pair.privateJwk,
  );
  return { pair, token };
}

describe('license keys', () => {
  it('verifies a key signed by the CLI tooling', async () => {
    const { pair, token } = await setup();
    expect(token.startsWith('HANASU1.')).toBe(true);
    const result = await verifyLicense(token, pair.publicJwk, NOW);
    expect(result).toEqual({
      ok: true,
      payload: {
        v: 1,
        id: 'HN-test',
        plan: 'pro',
        issued: NOW - 1000,
        expires: null,
        name: 'Order 1',
      },
    });
  });

  it('rejects a key signed by someone else', async () => {
    const { token } = await setup();
    const other = await generateKeyPair();
    expect(await verifyLicense(token, other.publicJwk, NOW)).toEqual({
      ok: false,
      reason: 'signature',
    });
  });

  it('rejects a payload that was edited after signing', async () => {
    const { pair, token } = await setup();
    const [prefix, , sig] = token.split('.') as [string, string, string];
    const forged = encode(
      new TextEncoder().encode(
        JSON.stringify({
          v: 1,
          id: 'HN-evil',
          plan: 'pro',
          issued: NOW,
          expires: null,
        }),
      ),
    );
    expect(await verifyLicense(`${prefix}.${forged}.${sig}`, pair.publicJwk, NOW)).toEqual({
      ok: false,
      reason: 'signature',
    });
  });

  it('honours expiry', async () => {
    const pair = await generateKeyPair();
    const token = await signLicense(
      { id: 'HN-short', issued: NOW - 5000, expires: NOW - 1 },
      pair.privateJwk,
    );
    expect(await verifyLicense(token, pair.publicJwk, NOW)).toEqual({
      ok: false,
      reason: 'expired',
    });
    expect((await verifyLicense(token, pair.publicJwk, NOW - 10_000)).ok).toBe(true);
  });

  it('reports a bad format for anything that is not a key', async () => {
    const { pair } = await setup();
    for (const bad of [
      '',
      'hello',
      'HANASU1.only',
      'OTHER.aaaa.bbbb',
      'HANASU1.@@@.###',
      `HANASU1.${encode(new Uint8Array([1]))}.${encode(new Uint8Array(64))}`,
    ]) {
      expect(await verifyLicense(bad, pair.publicJwk, NOW)).toEqual({
        ok: false,
        reason: 'format',
      });
    }
  });

  it('tolerates whitespace around a pasted key', async () => {
    const { pair, token } = await setup();
    expect((await verifyLicense(`  ${token}\n`, pair.publicJwk, NOW)).ok).toBe(true);
    expect(parseLicense(token)?.payload.id).toBe('HN-test');
  });

  it('shares its base64url encoding with the tools and has a message for every failure', () => {
    const bytes = new Uint8Array([251, 255, 0, 1, 62, 63]);
    expect(toBase64Url(bytes)).toBe(encode(bytes));
    expect(Array.from(fromBase64Url(encode(bytes)) ?? [])).toEqual(Array.from(bytes));
    expect(fromBase64Url('a+b')).toBeNull();
    expect(newLicenseId()).toMatch(/^HN-[A-Za-z0-9_-]{12}$/);
    for (const reason of ['format', 'signature', 'expired', 'unsupported'] as const) {
      expect(LICENSE_MESSAGES[reason].length).toBeGreaterThan(10);
    }
  });
});
