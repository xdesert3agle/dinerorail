---
paths:
  - "src/components/**"
  - "src/App.tsx"
---

# Components (`src/components/`, `App.tsx`)

## What there is to reuse

- **Fields:** `NumberField`, `DateField` (air-datepicker), `NameCombobox`, `Toggle` and `SwitchInput` (the bare switch).
- **Explanations:** `Tip`/`TipTitle`, `Term`/`TermProvider`, `TipSumRow`, `TipEquation` (every «=» with icons in a bubble) and `glossary.tsx` (shared definitions).
- **Pieces:** `Icon`, `PathIcon`, `Rarity`, `RemoveGlyph`, `RewardInline` (a reward with its icons), `Toast`.
- **Structures:** `EditDialog` with `useEditDialog`, and `SortableRows` (rows reordered by a handle and turned to dust on removal, on `@dnd-kit`).
- **Helpers:** `format.ts` (every es-ES formatter), `kinds.ts`, `motion.ts`, `inputs.ts`, `useFocusNew.ts`, `layer.ts`.

## Figures

- Totals go through `fmtSingles`, and `wholeSingles` in card headers. They show the pass ticket and the figure (`.card-total`), never a sentence.
- A real zero shows as «0». «—» only means "not applicable".
- No state is shown by color alone.

## Explanations

- **`Tip`** explains a value on hover, focus or tap, linked with `aria-describedby`. `control` wraps a button; without it, the value is a `role="button"` toggletip with `aria-expanded`.
- **No `title`** for explanations; it is allowed only on controls with an accessible name.
- **Glossary:** a dotted-underlined term opens its definition, headed by the term itself (`TipTitle`). A term has one definition, shared through `glossary.tsx`, and is marked once per card, where something is decided.
- A `Toggle`'s `tip` or a `NumberField`'s `info` is opened by the `Term` in its label, which marks only the defined word («Pity» in «Pity de personaje»), or the whole label when it is the term.
- A bubble under a card title is headed by what it explains, never by that title («Simulación» under «Previsión de suerte»). Explanations of a setting or a value («Precios de los paquetes», a cost) have no heading.

## Controls

- **`NumberField`** delivers clamped integers, so parents do not clamp again. Emptied, it delivers 0. While focused, the typed text is left alone. Amounts in the thousands, typed rather than counted (Jades, Esquirlas), pass `noStepper`.
- **The segmented control** (`.segmented` with `.segment` buttons) serves the theme and mode selectors, the store and the Path filter.
- **`Toggle`** is for on/off settings. Per-row choices stay checkboxes (the 50/50, the ×2). The sources' bare `role="switch"` is named by the source's visible name (`aria-labelledby`), so it is not a `Toggle`.
- **Add buttons** go in the container they add to: in the card's header («+ Versión», «+ Personaje»), or, for a list inside an edit dialog, at the end of that list, sharing the line with its total (`.event-foot`).
- **Remove buttons** are `btn btn-ghost btn-remove` with `<RemoveGlyph />`, never ✕. The toast and the edit dialog close with the same button.
- **Tabs** change the URL hash and the history, so they are navigation: links in a `<nav>` with `aria-current="page"`, not an ARIA tablist.
- **The mode buttons** store the opposite of the system as `light`/`dark`; pressing the one that matches the system stores `system` again, never that mode, which would pin it.

## Read in the card, edit in a dialog

Fuentes de ingresos and Versiones y eventos show read-only rows, and a ghost «Editar» (`aria-haspopup="dialog"`) opens that one in an `EditDialog`.

- **Changes are saved as they are typed,** so closing never loses anything: «Terminar edición», the X, Esc and a click on the backdrop all just close, and return the focus to «Editar». «Terminar edición» repeats the X on purpose: an X alone could read as «cancel».
- The foot holds only the actions: «Eliminar …» on the left (`btn btn-ghost btn-danger`) and «Terminar edición» on the right (a plain `.btn`). Settings of the edited thing go with the fields.
- Two widths: a few fields (a source) by default, `wide` for the event rows. In a version, every field starts after the handles' gutter (`--row-gutter`), even with no events, while the title and the foot stay on the edge.
- The focus starts on the dialog itself, so a phone does not open its keyboard; on something just added, on its first field.
- The content mounts once the dialog is open: closed, it has no box, and what measures itself on mount (`NumberField`'s thousands mask) would come out at zero.
- Deleting from it goes through `removed(commit)`, which closes first and then deletes, so the undo toast lands outside.

**Traps with the modal:**
- It makes everything outside it inert and puts it underneath, so whatever floats (bubbles, toast, screen-reader announcements) portals through `useLayer` (`layer.ts`). `DateField`'s calendar goes next to its field instead: air-datepicker misplaces it in a scrolled container.
- Whatever closes on Esc inside it (a bubble, the calendar, the move menu) calls `preventDefault`, or Esc closes the dialog too.

## Focus, undo and reordering

- **Undo instead of confirmations:** deleting or replacing data passes a `Notice` to `onChange`, and the toast offers «Deshacer». Any other change closes that toast, also one arriving from another tab, because its snapshot predates the change.
- **The focus never falls to `<body>`:** what deletes something hands it on (the ✕ of the next row, or the add button).
- **Reordering always has a way without dragging:** the handle's «Subir / Bajar» menu on a tap, and the keyboard (WCAG 2.5.7).
- Motion respects `reducedMotion()`: rows do not turn to dust, and the theme just changes instead of uncovering with a circle.

## Key dates list (`TargetDate`)

Only the next version shows (or up to the one with the target date). The folded list grows on its own to show the target date but never shrinks on its own (picking a date higher up leaves the rows below); «Ver menos» folds it back.
