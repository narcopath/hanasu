# Launch guide

What stands between this codebase and a first paying customer. Nothing here is a guarantee of sales.

## What you are selling

A speaking-first Japanese course that runs offline in the browser: a daily session, role-plays scored by voice, spaced review, grammar with a conjugator, graded reading with audio, and N5 and N4 practice exams. It is one-time pay, with no account and no subscription.

Be exact about the edges in your listing:

- N5 and N4 are written. N3 to N1 are planned. Say "N5 and N4" and not "N5 to N1".
- Practice exams mirror JLPT sections but are scored by the app. Never write "JLPT-accurate" or promise a pass.
- Speech scoring checks whether the browser heard the words, not pitch or pronunciation quality.

## Before you charge anyone

1. **Get the content reviewed.** Pay a native speaker or a qualified teacher to read the N5 and N4 phrases, readings and particle items. This is the single biggest risk to trust. Budget a few hours of their time per level.
2. **Test on real devices.** Not yet tested by me: microphone and speech recognition, text to speech voices, installing the PWA, drawing with a finger or stylus. Safari on iPhone and Chrome on Android first.
3. **Set the license keys and price.** Follow docs/MONETIZATION.md. Keep the private key off GitHub and out of any zip.
4. **Decide on refunds and support.** Write a refund line and a support email before launch.
5. **Check your legal basics:** sales tax or VAT through your payment provider, a privacy line (the app stores everything on the device and sends nothing), and a licence file for the code.

## Pricing notes

The default $39 label is a placeholder. A one-time price makes sense because the content is finite (two levels). Selling N3 to N1 later as a paid upgrade is a natural second product. Change the number only after real people hesitate or do not.

## Where to find first users

- Communities where people study for the JLPT or follow Japanese-learning channels, as a useful free tool first and a paid one second.
- A short screen recording of a role-play and an exam result, which show the product better than text.
- The free tier is real on purpose: let people finish three units before they decide.

## Store listing checklist

- Name, one-line promise, three screenshots (Today, role-play, exam result), a clear statement of what is and is not included.
- Honest feature list, matching the README.
- A support address and a link to the privacy statement.
- If you later wrap it as a native app, store review and in-app purchase rules are a separate project.

## Release checklist

- [ ] `npm ci && npm run check` passes
- [ ] `.env` has the public key, checkout URL and price
- [ ] A test license activates and a bad one is rejected
- [ ] Built site deployed over HTTPS (needed for the microphone and install)
- [ ] Native-speaker review done, or the listing says the content is unreviewed
- [ ] Tried on a phone: install, a role-play, a quiz, an exam
