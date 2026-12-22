/**
 * Product settings. Everything here can be set at build time with environment variables, so the
 * same source builds both an open edition and a paid one:
 *
 *   VITE_LICENSE_PUBLIC_KEY  public key printed by `node tools/keygen.mjs` (JSON)
 *   VITE_CHECKOUT_URL        where the "Get Pro" button sends buyers (a Stripe Payment Link, say)
 *   VITE_PRICE_LABEL         shown on the pricing page, e.g. "$39"
 *   VITE_PRICE_NOTE          small print under the price
 *
 * With no public key the app runs fully unlocked and hides every upgrade prompt.
 */

export interface ProductConfig {
  name: string;
  licensePublicKey: JsonWebKey | null;
  checkoutUrl: string;
  priceLabel: string;
  priceNote: string;
  /** Units a free learner can open. Kana, the kana game and statistics are always free. */
  freeUnitIds: readonly string[];
}

export function parsePublicKey(raw: unknown): JsonWebKey | null {
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  try {
    const key = JSON.parse(raw) as JsonWebKey;
    return key.kty === 'EC' && key.crv === 'P-256' && key.x && key.y ? key : null;
  } catch {
    return null;
  }
}

export const PRODUCT: ProductConfig = {
  name: 'Hanasu',
  licensePublicKey: parsePublicKey(import.meta.env.VITE_LICENSE_PUBLIC_KEY),
  checkoutUrl: String(import.meta.env.VITE_CHECKOUT_URL ?? ''),
  priceLabel: String(import.meta.env.VITE_PRICE_LABEL ?? '$39'),
  priceNote: String(
    import.meta.env.VITE_PRICE_NOTE ?? 'One payment. Lifetime access. Free updates.',
  ),
  freeUnitIds: ['greetings', 'intro', 'numbers'],
};
