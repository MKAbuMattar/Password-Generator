# Pracryptmate

Password and passphrase generator with a strength checker. Runs offline as an installable PWA. Passwords never leave the device.

Live: https://mkabumattar.github.io/Password-Generator/

## Features

**Generate**

- Random passwords, 4 to 128 characters, from `crypto.getRandomValues` with rejection sampling (no modulo bias)
- At least one character from every selected set (A-Z, a-z, 0-9, symbols)
- Avoid look-alike characters (`I l 1 O 0`), add your own characters, ban specific ones
- Passphrases from the [EFF large wordlist](https://www.eff.org/dice) (7,776 words), with separator, capitalization and digit options
- PINs
- Entropy in bits, zxcvbn score and crack time for every result
- Digits and symbols shown in their own colors, so look-alikes are easy to read
- Hide button blurs the result for screen sharing
- Shield button sends the generated password to the Check tab and runs the breach check in one press
- Optional clipboard clear 30 seconds after copying
- Keyboard shortcuts: `N` new, `C` copy
- Bulk mode: up to 100 at once, copy all or download as `.txt`
- Recently copied list, kept in memory for the current tab only
- Each mode keeps its own settings (random length, passphrase words, PIN digits starting at 4), remembered between visits along with the last tab (never passwords)

**Check**

- Length and character types present
- Strength score, warning, suggestions and crack times for 4 attack scenarios, via [zxcvbn-ts](https://github.com/zxcvbn-ts/zxcvbn)
- Optional breach check against [Have I Been Pwned](https://haveibeenpwned.com/Passwords) with k-anonymity: only the first 5 characters of the SHA-1 hash are sent

**App**

- Maximalism + brutalism UI: loud color blocks on a halftone ground, extra-wide heavy type, ink outlines, square corners and hard offset shadows. See [DESIGN.md](DESIGN.md).
- A live ticker of fresh random strings under the wordmark (decorative, hidden from screen readers, stops with reduced motion)
- Installable, with app shortcuts for Passphrase, PIN and Check (links work too: `?mode=pin`, `?tab=check`)
- Works fully offline (service worker precaches everything, including dictionaries)
- Theme switch: System, Light or Dark, applied before first paint
- 22 languages, picked from the browser or chosen in the header, with right-to-left layout for Arabic and Persian. Strength warnings and tips are translated by zxcvbn-ts in 18 of them (Hindi, Swedish, Ukrainian and Vietnamese show those in English). Passphrase words are English.
- The address bar follows the view (`?mode=pin`, `?tab=check`), so any view can be bookmarked or shared
- Keyboard and screen reader friendly tabs, live regions for results
- Strict Content Security Policy on the built page

## Stack

Vite, TypeScript, no UI framework. Archivo and JetBrains Mono variable fonts, self-hosted through Fontsource. zxcvbn-ts for strength, vite-plugin-pwa for the service worker, Vitest for tests, Biome for lint and format.

## Project layout

```
src/
  main.ts          entry: starts the features in order
  core/            pure logic, no DOM: generator, strength + breach check (with tests)
  features/        one file per UI area: generator, checker, navigation, preferences, ticker
  common/          DOM helpers and the strength meter shared by both tabs
  i18n/            t(), language loading, duration formatting; locales/*.json (one per language)
  constants/       storage keys and limits
  data/            EFF wordlist (JSON)
  styles/          main.css
  types/           module declarations
public/            icons, theme.js (runs before first paint)
```

Adding a language: copy `src/i18n/locales/en.json`, translate the values, add the code and native name to `LANGUAGES` in `src/i18n/index.ts`. The i18n test fails if a key or placeholder is missing.

Dependencies are pinned to exact versions (`.npmrc` has `save-exact=true`); Dependabot proposes updates weekly.

## Develop

```sh
pnpm install
pnpm dev          # http://localhost:5173/Password-Generator/
pnpm check        # lint, typecheck, test, build: what CI runs
pnpm format       # auto-fix lint and formatting
```

Pushes to `main` deploy to GitHub Pages through `.github/workflows/ci.yml`. Pages source must be set to **GitHub Actions** in the repo settings.

## Docs

- [PRODUCT.md](PRODUCT.md): what the product is and what must stay true
- [DESIGN.md](DESIGN.md): the visual system (tokens, components, rules)
- [AGENTS.md](AGENTS.md): working rules for coding agents and contributors

## License

Wordlist: EFF, [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/).
