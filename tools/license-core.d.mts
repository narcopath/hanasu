export function toBase64Url(bytes: Uint8Array): string;
export function generateKeyPair(): Promise<{ publicJwk: JsonWebKey; privateJwk: JsonWebKey }>;
export function signLicense(
  fields: { id: string; plan?: 'pro'; issued: number; expires: number | null; name?: string },
  privateJwk: JsonWebKey,
): Promise<string>;
export function newLicenseId(): string;
