---
paths:
  - "src/styles.css"
  - "src/fonts.css"
  - "src/assets/fonts/**"
  - "src/components/{Masks,CosmicArt}.tsx"
  - "src/components/themeReveal.ts"
  - "index.html"
---

# Styles and skins

`styles.css` opens with an index of its sections (`/* == Name == */`), and each token explains its value next to it. Read the token before changing it, and use tokens: never hard-code colors.

## Organization

- Color tokens are `light-dark(light, dark)`. The dark blocks hold only `color-scheme` and non-color tokens, written twice: once in the media query and once under `[data-theme='dark']`.
- The base is Aha and Sparxie overrides it. `:where(:root[data-skin^='aha'])` is kept only for Aha extras that Sparxie must not inherit. Skin rules sit next to their component under `:where()`, so they keep base specificity.
- The field base rule is under `:where()`, so components need no `[type]`. No `!important`.
- **Variants set variables instead of undoing rules:** `--btn-bg`, `--btn-hover-bg`, `--btn-hover-border`, `--btn-ghost-hover-text`, `--switch-*`, `--focus-ring`. Floating surfaces (`.dupe-pop`, `.tip`, `.toast`) share one rule.
- Width queries use range syntax (`width <= 720px`, `width > 720px`): with display scaling the width can be fractional, and a 1179/1180 pair left a gap.
- air-datepicker's CSS is imported in `main.tsx` before `styles.css`, which overrides it by source order.
- «Colores forzados» (Windows high contrast), the last section: a state drawn with a background or a shadow needs an outline or border in a system color there, because forced colors remove both.

## Skins

- `aha-cosmic` («Cosmic Aha»), `aha` («Queen Aha», the default and the CSS base) and `sparxie` go in `data-skin` on `<html>`. Light/dark is separate, in `data-theme`, with no attribute for `system`. Plain «Aha» here means what both Ahas share.
- A new skin goes into `Skin` (`types.ts`), `SKINS` (`store.ts`) and the inline script of `index.html`.
- Cosmic Aha's block redefines only color tokens. Its accent is violet and not an alarm color, like Sparxie's turquoise: problems use `--danger`.
- Sparxie comes from `designs/droolsuite.DESIGN.md`.
- **Fonts:** self-hosted woff2 with their licenses. Card Characters (`--font-card`, Aha's card titles and result figures) has a single weight of 400. In Sparxie, Pixelify Sans is only for labels without digits, numbers use Courier Prime, and window titles, bubble headings and big figures use ChicagoFLF (`--font-display`).

## Color

- **The accent** marks problems («Faltan», a row that does not fit), selection and focus. Never neutral data or controls at rest. Deliberate extras: `--border-pop` on bubbles and toast, «Deshacer», and `--accent-frame` on the Resumen card and its stat boxes.
- **Contrast:** text at 4.5:1 or more. `--field-border` is at 3.3:1 with the card and the field's own fill; `--border` separates cards, not controls.
- **Layers** are about 1.19:1 apart in Aha: `--surface` (card, also the edit dialog), `--surface-2` (buttons, stat boxes, the dragged row).
- **What does not count** (a source turned off, an event that misses the target date) is dimmed by redefining the text tokens to `--text-muted` inside it, with only its icons at half opacity. Never `opacity` on text: it drops below 4.5:1.
- No state is shown by color alone. No decorative gradients, only functional ones. Rarity colors are the game's own.

## Size, space and layout

- Spacing `--space-1…5` (4/8/12/16/20; 6px for repeating row pitch), and `--card-gap` between a card's header and its blocks (12; 4 in the Resumen). The plan's first row sits at 16 instead, an approved exception (`docs/decisiones.md`).
- Type scale 12/13/14/16/18/20/24/56px. Totals: a row's figure 16 < a sum of rows 18 < a card header 20, set with `--total-size`/`--total-icon`.
- **Nothing jumps:** use fixed `rem` columns, reserve space with `.invisible`/`.swap`, and align numbers with `var(--num-variant)`. Card headers never wrap; the title wraps instead.
- Field padding follows `--input-nudge` (0 in Aha, −1px in Sparxie, whose Courier sits high). `.combo-value` paints the unfocused name at `50% + 6px − var(--input-nudge)`, because Chrome shifts input text that falls back to another font (the ★). Keep that formula if the padding changes.
- **Ghost text buttons align by their box when they are actions** («Editar», «Deshacer», «Eliminar …»). Only one that reads as a link under a column of text («Ver N versiones más») aligns its text instead, with a negative margin.
- Icon buttons in a row share fully rounded ends: the remove button is a circle and the drag handle a capsule (near-square in Sparxie).
- **Touch:** under `pointer: coarse`, small controls get a 44px hit area (36px tall on `.check`). Glossary terms sit above it.

## Breakpoints

- 2000 and 1480 (dupe gallery), 1180 (two columns), 1040 (Configuración aside).
- ≤720 (rows split into two lines; >720 the reverse), ≤560 (phones), ≤520 (sources), ≤430 (events in three lines) and ≤350.
- Container queries: `plan` 29rem, key dates 36rem, account 30 and 44rem.
- Below 1180px the cards of Calculadora order by class: Resumen, Recursos actuales, Plan, Previsión, Fecha objetivo, Versiones y eventos, Paquetes, Desglose.

## Floating and motion

- Stacking goes by `--z-raised`, `--z-list`, `--z-popover`, `--z-tip`, `--z-toast`. The edit dialog sits above all of them in the browser's top layer, and whatever floats over it goes inside it (`layer.ts`).
- What floats over a control grows from it at `--pop-scale` (`pop-in`/`pop-out`), with `scale` and never `transform`, which would re-anchor fixed pieces inside it. The edit dialog only fades, for the same reason.
- Every `.btn` and `.chip` fades its hover with `--fade-in`/`--fade-out` and shrinks to `--press-scale` while pressed. Not the drag handle, which picks the row up on press, and not in Sparxie, whose press is the inverted bevel.
