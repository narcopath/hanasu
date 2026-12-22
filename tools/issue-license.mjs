#!/usr/bin/env node
// Issue a license key for a customer.
//
//   node tools/issue-license.mjs --name "Order 1042" [--days 365] [--key license-private-key.json]
//
// Omit --days for a lifetime license. Each issue is appended to licenses-issued.csv so you have a
// record for support and refunds.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { newLicenseId, signLicense } from './license-core.mjs';

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const keyFile = arg('key') ?? 'license-private-key.json';
if (!existsSync(keyFile)) {
  console.error(`Cannot find ${keyFile}. Run "node tools/keygen.mjs" first.`);
  process.exit(1);
}

const days = arg('days') === undefined ? null : Number(arg('days'));
if (days !== null && (!Number.isFinite(days) || days <= 0)) {
  console.error('--days must be a positive number.');
  process.exit(1);
}

const issued = Date.now();
const fields = {
  id: newLicenseId(),
  issued,
  expires: days === null ? null : issued + days * 86_400_000,
  ...(arg('name') ? { name: arg('name') } : {}),
};
const token = await signLicense(fields, JSON.parse(readFileSync(keyFile, 'utf8')));

const row = [
  fields.id,
  JSON.stringify(arg('name') ?? ''),
  new Date(issued).toISOString(),
  fields.expires ? new Date(fields.expires).toISOString() : 'lifetime',
];
appendFileSync('licenses-issued.csv', `${row.join(',')}\n`);

console.log(token);
