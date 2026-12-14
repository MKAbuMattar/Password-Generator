# Pracryptmate

## What it is

An offline password, passphrase and PIN generator with a strength checker. Installable PWA, open source, by Mohammad Khaled Abu Mattar.

## Who uses it and when

Anyone who needs a new password right now: at a sign-up form, on a phone or a laptop, often mid-task in another tab. They want a strong secret copied in seconds, then they leave.

## What must stay true

- Passwords are generated on the device with a CSPRNG and never leave it.
- The breach check sends only the first 5 characters of a SHA-1 hash, and only when the user presses it.
- Works offline, in 22 languages, right-to-left included, light and dark.
- Accessible: keyboard, screen readers, reduced motion, 44 px targets.

## Brand commitments

- Name: Pracryptmate, with "mate" in the accent color.
- Visual direction (pinned by the owner, 2026-12-14): maximalism + brutalism in one UI (claymorphism tried and dropped). See DESIGN.md.

## Surfaces

- Generate tab (Operate): one strong secret, one obvious Copy.
- Check tab (Operate): paste, see strength, optionally check breaches.
