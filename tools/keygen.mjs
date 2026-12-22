#!/usr/bin/env node
// Create the signing key pair for Pro licenses. Run once.
//
//   node tools/keygen.mjs
//
// The PRIVATE key is written to license-private-key.json. Keep it secret and back it up: anyone
// who has it can mint licenses, and if you lose it you cannot issue new ones for the same public
// key. It is already listed in .gitignore. The PUBLIC key is printed for you to put in your build.
import { existsSync, writeFileSync } from 'node:fs';
import { generateKeyPair } from './license-core.mjs';

const file = 'license-private-key.json';
if (existsSync(file) && !process.argv.includes('--force')) {
  console.error(
    `${file} already exists. Refusing to overwrite it. Use --force only if you mean it.`,
  );
  process.exit(1);
}

const { publicJwk, privateJwk } = await generateKeyPair();
writeFileSync(file, JSON.stringify(privateJwk, null, 2), { mode: 0o600 });

const pub = JSON.stringify({
  kty: publicJwk.kty,
  crv: publicJwk.crv,
  x: publicJwk.x,
  y: publicJwk.y,
});
console.log(`Private key saved to ${file}. Keep it secret.\n`);
console.log('Public key. Set this when you build the app:\n');
console.log(`VITE_LICENSE_PUBLIC_KEY='${pub}'\n`);
