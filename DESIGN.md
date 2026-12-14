# Design

Maximalism + brutalism in one UI. Pinned by the owner on 2026-12-14. A claymorphism blend was tried and rejected, so keep corners square and shadows hard.

| Movement   | What it brings                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Maximalism | Loud color blocks, halftone dot ground, a ticker of live random strings, tilted stickers, oversized extra-wide type             |
| Brutalism  | 3px ink outlines on everything, square corners, hard offset shadows with no blur, presses that push a block into its own shadow |

All tokens live at the top of `src/styles/main.css`.

## Color

Brand blocks are fixed in both themes:

| Token      | Value     | Used for                                                          |
| ---------- | --------- | ----------------------------------------------------------------- |
| `--ink`    | `#0b0b0c` | outlines, secret block, ticker band, footer                       |
| `--yellow` | `#ffe14d` | light ground, number boxes, crack times, chevrons, ticker text    |
| `--pink`   | `#ff4d8d` | wordmark sticker, Copy, symbols in the secret, dark-theme shadows |
| `--blue`   | `#3355ff` | Random mode, breach button, focus ring                            |
| `--orange` | `#ff7a1a` | Passphrase mode, warnings, score 2                                |
| `--mint`   | `#5ef2b0` | PIN mode, digits in the secret, Copied, scores 3 and 4            |
| `--red`    | `#ff3b30` | scores 0 and 1, breach found, errors                              |

Theme roles (`--ground`, `--surface`, `--text`, `--edge`, `--drop`) use `light-dark()`. In dark mode the edges turn off-white and the hard shadows turn pink.

`--mode` follows the selected generator mode (blue, orange, mint) through `body:has(...)`. It paints the hero's offset block, the slider thumb and the active segment.

## Type

- Display: Archivo Variable at `font-stretch: 125%`, weight 900, uppercase. Used for the wordmark, tabs, slider labels, Copy and stickers.
- Body: Archivo Variable at normal width.
- Secret and data: JetBrains Mono Variable.
- Fonts are self-hosted (Fontsource), emitted as files (never inlined, the CSP blocks `data:` fonts) and precached for offline use.

## Shape and depth

| Token                      | Value                                          |
| -------------------------- | ---------------------------------------------- |
| `--bw`                     | `3px` outline                                  |
| radius                     | `0` everywhere                                 |
| `--shadow` / `--shadow-sm` | 8px / 4px hard offset, no blur (6px on phones) |
| hero                       | 10px offset in `--mode`                        |

Pressing moves a block `translate(4px, 4px)` and drops its shadow. Selected tabs and checked chips stay pressed.

## Motion

- `--ease` (exponential out) for everything. Presses are 80ms and have no easing.
- Characters slam in with a 12ms stagger. Copy stamps a check.
- The ticker loops every 60 seconds. `prefers-reduced-motion` turns off all animation and transitions.

## Layout

- Header: giant wordmark with a tilted pink sticker, then the language and theme controls.
- Ticker band across the full width.
- Folder tabs.
- At 60rem and wider, two columns: the hero (secret, Copy, strength) on the left, sticky, and the control stack on the right. Below 60rem, one column.

## Components

- **Secret**: an ink block. Digits are mint and symbols are pink. Past 32 characters it steps down a size (`data-long`).
- **Copy**: the biggest pink block. It turns mint with a stamped check for 1.6 seconds.
- **Strength**: four outlined bars and a tilted sticker colored by score.
- **Mode switch**: three ruled blocks. The active one fills with `--mode`.
- **Chips**: square tags. When checked they become ink, pressed in, with a mint check.
- **Switch**: a square track and a square knob. The track turns mint when on.
- **Disclosures**: ink-ruled bars with a yellow chevron box that turns pink when open.

## Rules

- No rounded corners, no blurred shadows, no gradients except the halftone dots.
- New controls take an outline (`--bw`), a hard offset shadow, and the push-in press.
- Color carries meaning: tones are for scores and modes, not decoration on data.
- Text stays at AA contrast. Ink text goes on brand blocks, and paper text only on blue and ink.
- RTL: use logical properties only. The ticker and the secret stay LTR.
