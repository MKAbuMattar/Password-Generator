# Agent guide

Pracryptmate: an offline password, passphrase and PIN generator with a strength checker. Vite + TypeScript, no UI framework, installable PWA, deployed to GitHub Pages.

Read [PRODUCT.md](PRODUCT.md) for what must stay true and [DESIGN.md](DESIGN.md) before touching UI.

## Commands

```sh
pnpm install
pnpm dev       # http://localhost:5173/Password-Generator/
pnpm check     # biome + tsc + vitest + vite build; must pass before any change is done
pnpm format    # biome auto-fix
```

## Layout

- `src/core/`: pure logic, no DOM (generator, strength, breach check). Tests sit next to the code.
- `src/features/`: one file per UI area. `main.ts` starts them in order: preferences (language first), generator, checker, navigation, ticker.
- `src/common/`: DOM helpers and the shared strength meter.
- `src/i18n/`: `t()`, language loading and `locales/*.json` (22 languages).
- `src/constants/`: storage keys and limits.
- `src/styles/main.css`: the whole visual system, tokens at the top.
- `public/theme.js`: applies the saved theme before first paint. It is a plain file because the CSP forbids inline scripts.

## Rules

- **Security**: generate only with `crypto.getRandomValues` and rejection sampling (`randomInt`). Never `Math.random`. Never send a password anywhere. The breach check sends only the 5-character SHA-1 prefix, and only on a button press.
- **Never store passwords.** localStorage holds options, tab, theme, language and toggles only.
- **CSP**: the build injects a strict CSP. No inline scripts or styles, no `data:` fonts, no new origins without adding them to `connect-src` in `vite.config.ts`.
- **i18n**: every visible string goes through `t()` or `data-i18n*`. Add a new key to all 22 locale files with the same placeholders. The i18n test fails otherwise.
- **RTL**: use logical CSS properties. Arabic and Persian are right-to-left.
- **Accessibility**: 44px targets, visible focus, labels on icon buttons, live regions for results, reduced motion respected.
- **Design**: maximalism + brutalism, one UI. No rounded corners or soft shadows. Follow DESIGN.md.
- **Dependencies**: exact versions only (`.npmrc` has `save-exact=true`). Prefer the platform over a new package.
- **Graph**: after changing code, run `graphify update .`.

## Git

- Never commit or push without the owner seeing the change first.
- Conventional commits (`feat:`, `fix:`, `chore:` and so on). No AI attribution of any kind: no Co-Authored-By trailer and no "Generated with" line, in commits, PRs, release notes or comments.
- Pushing to `main` deploys to Pages. The repo's Pages source must be set to GitHub Actions.
