# Monetization

Hanasu ships as one codebase that can be built two ways.

| Edition   | How you get it                                              | What it does                                       |
| --------- | ----------------------------------------------------------- | -------------------------------------------------- |
| **Open**  | Build with no `VITE_LICENSE_PUBLIC_KEY`                     | Everything unlocked, no upgrade prompts. MIT code. |
| **Gated** | Build with `VITE_LICENSE_PUBLIC_KEY` set to your public key | Free tier plus a one-time **Hanasu Pro** unlock    |

## The model

Freemium with a one-time payment, which is the simplest thing that works for a client-side app with no accounts and no server.

- **Free:** all of hiragana and katakana, the Kana Dojo, the first three units (Greetings, Introductions, Numbers and time), their lessons, phrases, vocabulary and role-plays, the Log, and backups.
- **Pro:** every other unit, which today means the remaining five N5 units (Eating out, Getting around, Shopping, Daily life, Help and clarity) and the whole N4 course, with every lesson, phrase, word, kanji and role-play inside them. New levels you add are Pro by default.

- **Also Pro:** the N5 and N4 practice exams and every reading passage except the first. Free quizzes draw only from free units.

The free tier is deliberately real. A learner can finish three units, say whole conversations aloud and decide whether the method works for them before paying.

The price is a build-time setting (`VITE_PRICE_LABEL`, default `$39`). The default is a placeholder, not research. Pick it by looking at what comparable one-off language tools charge, then adjust after you have real buyers.

## How a license works

A license is a signed token, checked in the browser against a public key compiled into the build.

```
HANASU1.<base64url payload>.<base64url ECDSA P-256 signature>
```

The payload holds an id, the plan, the issue date, an optional expiry and an optional name. The app verifies the signature with the Web Crypto API, entirely offline, and stores the token under its own `localStorage` key (`hanasu.license.v1`) so progress backups never contain it.

You keep the **private** key. Anyone holding it can mint licenses, so it never goes in the repository (it is in `.gitignore`), never in the build, and ideally lives in a password manager as well as on your machine.

## Set up, once

```bash
node tools/keygen.mjs
```

This writes `license-private-key.json` (readable only by you) and prints a line like `VITE_LICENSE_PUBLIC_KEY='{"kty":"EC",...}'`. Copy `.env.example` to `.env.local`, paste that line in, and set `VITE_CHECKOUT_URL` to your checkout page.

Then `npm run build`. The resulting `dist/` is the gated edition. For GitHub Pages, add the same values as repository variables and pass them to the build step in `.github/workflows/pages.yml`.

## Selling it, with no backend

1. Create a hosted checkout. Two routes:
   - **Stripe Payment Link.** Cheapest and flexible, but you are the seller of record, so sales tax and VAT obligations are yours.
   - **A merchant-of-record service** (Lemon Squeezy, Paddle, Gumroad and similar). They collect and remit sales tax and VAT for you in exchange for a higher fee. For a first product sold worldwide by one person, this is often the less risky choice. Check current fees and terms before choosing.
2. Put the checkout URL in `VITE_CHECKOUT_URL`. The "Get Pro" button on the pricing page opens it.
3. When an order arrives, issue a key and email it:

   ```bash
   node tools/issue-license.mjs --name "Order 1042"            # lifetime
   node tools/issue-license.mjs --name "Order 1043" --days 365 # one year
   ```

   The key is printed to the terminal and logged to `licenses-issued.csv` (also git-ignored) for support and refunds.

4. The buyer pastes the key into Settings or the pricing page. It unlocks instantly and works offline.

That is a manual step per order, which is fine for the first dozens of customers and gives you direct contact with them. Automating it is the next step (below).

## Automating delivery later

When manual issuing becomes a chore, add a small serverless function (Cloudflare Worker, Netlify or Vercel function) that:

1. receives the payment provider's webhook and **verifies its signature**,
2. signs a license with `tools/license-core.mjs` using the private key held as a secret in that platform,
3. emails the key to the buyer.

This repository does not ship that code, because it needs your provider account and your secret. `tools/license-core.mjs` has the signing function you would reuse.

## What this does not do

Be clear-eyed about this before you rely on it.

- **It is not copy protection.** The app runs in the buyer's browser, so a determined person can edit the code, rebuild without the gate, or share a key. Signed licenses stop casual sharing of a hand-edited key and give honest buyers a clean unlock. They do not stop piracy. For most small education products that is an acceptable trade, and the MIT license on the open edition means you are choosing to publish the code.
- **Keys cannot be revoked** by the app, because it never phones home. Use expiry dates if you need time-limited access, and keep the CSV to handle refunds by policy.
- **There are no accounts or cross-device sync.** Progress lives in each browser. Backups move it between devices.

If you later want hard enforcement, accounts or sync, that needs a server, and you would likely keep the open edition as the marketing funnel.

## Before you charge anyone

- **Native-speaker review.** The usage notes, role-plays and example sentences were written carefully but have not been reviewed by a native speaker. Pay someone to review them before selling. Errors in a paid language product cost you trust fast.
- **Do not overclaim.** The curriculum is a beginner foundation, roughly the level people call N5. The JLPT publishes no official N5 word list, so do not describe the product as JLPT-certified or exam-guaranteed. The speaking check scores recognised words, not pitch accent, and the app says so.
- **Legal basics.** Publish a refund policy and a short privacy statement (the app stores progress on-device and sends nothing, but browsers may send microphone audio to their own speech service). Sort out business registration and tax for your location with a professional.
- **Demand first.** Nothing here guarantees revenue. A landing page and ten conversations with learners will teach you more about price and positioning than more features will.
