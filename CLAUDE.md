# CLAUDE.md

Dinero Rail is a calculator for Honkai: Star Rail. It projects Stellar Jades and pulls up to a target date, plans pulls for future banners, and estimates their odds. It is a client-only React 19 + Vite + TypeScript app with no backend.

The UI text and code comments are in Spanish, and new ones should be too.

## Where the rest is

The rules of each area are in `.claude/rules/` and load on their own when a file they cover is read or edited. They do not load from a search or a shell edit: when planning or answering about an area without opening its files, read its rule first.

| Rule | Covers |
| --- | --- |
| `motor.md` | `src/engine/`: units, income, pity, planning, odds, key dates |
| `datos.md` | `src/state/`, catalog, details, account: localStorage, nanoka and yatta |
| `componentes.md` | `src/components/`, `App.tsx`: shared controls, dialogs, explanations, focus, undo |
| `estilos.md` | `styles.css`, fonts, skins: tokens, colors, layers, breakpoints |
| `despliegue.md` | `vite.config.ts`, `index.html`, GitHub Actions: CSP and Pages |

- **[PRODUCT.md](PRODUCT.md):** users, product principles and open product decisions (read by the impeccable skill).
- **[docs/decisiones.md](docs/decisiones.md):** design alternatives the user already tried and rejected. Check there before proposing a design change.

## Commands

```powershell
npm run dev                         # Vite dev server
npm run build                       # tsc -b (type check) + vite build → dist/ (empties dist/)
npm test                            # vitest run (all tests)
npx vitest run src/engine/odds.test.ts      # one file
npx vitest run -t "nombre del test"          # one test by name
```

- **Before calling something done,** run `npm test` and `npm run build`. There is no linter, and an unused import or variable fails the build.
- **Never commit or push unless asked.** Every push to `main` publishes to GitHub Pages, the link the user's friends use.
- **Run the tests from `D:\` in uppercase** (in Git Bash, `cd /D/Dev/dinerorail`): from `d:\`, Vitest loads twice and every file fails with «failed to find the current suite».
- **No `sed -i` on `src/` while the dev server runs:** on Windows it breaks Vite's watcher. Edit files in place.
- Imports go packages first, then `../`, then `./`, each alphabetical by path.

## How to handle requests

Most work arrives as small, one-off UI requests. Never apply them blindly; that is how patches pile up.

1. **Before editing,** find where the thing is defined and what else uses it: the token, the shared component or the engine function.
2. **Check whether the request fits the system.** These are signs that it does not:
   - doing it right means touching the same value in several places;
   - adding a special case, an override or a stronger selector;
   - duplicating logic;
   - bypassing a token or shared control.
3. **If it does not fit,** say so in a line or two and propose fixing the system first, with the reason. For example: "button colors should become a token; today this change would touch three rules."
   - Wait for the user's go-ahead if the fix changes more than they asked for.
   - A purely internal improvement can be done directly and reported.
4. **If it fits,** do it, following steps 5 and 6.
5. **While doing it:**
   - Reuse before writing: look for an existing function, component, token or rule that does the job, or generalize it.
   - Keep siblings consistent: if the change touches one instance of a pattern (a card, a button, a row), apply it to the others or ask.
   - Engine and state changes come with their tests, next to the code they test.
6. **Before calling it done:**
   - Remove what the change left orphaned: dead code, unused CSS rules, tokens, exports or texts.
   - Correct the rule in `.claude/rules/` that the change made false. Add to it only what the code cannot tell: a convention to follow, a trap, a reason. How a piece works goes in a comment next to it, and this file stays short.
   - Add rejected alternatives to `docs/decisiones.md`.
   - Run `npm test` and `npm run build`.

## Everywhere

- **Business logic goes in `src/engine/`** (pure, framework-free), not in components. `App.tsx` owns the state, runs the calculations once and passes the results down.
- **Saved data:** the users' data lives only in their localStorage. Adding or reshaping a field of `AppState` goes through `normalizeState`, and `AppState.version` is never bumped without a conversion: the state would be replaced by the defaults (`datos.md`).
- **Vocabulary of the UI:**
  - Totals are in **«tiradas»** ("singles" stays in code).
  - A game version is **«versión»** («4.7 · 1.ª parte»), but `Patch` in code. Keep `Patch`: `version` already names schema versions and a patch's number.
  - The planner card is «Plan de tiradas», and texts say «el plan».
  - The pity: its **«límite»** is the value in Configuración › Pity (80/70); the game's own (90/80) is «el límite del juego». Never «pity duro», which named both.
  - The bet is «50/50» on the character banner and «75/25» on the light cone one: texts take it from `fiftyFiftyName(kind)`. "fiftyFifty" stays in code for both.
  - An exchange rate names the items («20 Cosmiluz = 1 Pase Especial»); «tirada» is the action and counts totals.
  - The Memory Path is «Reminiscencia».
- **Voice of the UI:** neutral, never «tú».
  - Actions use the infinitive, states use nominal phrases, and explanations and instructions are impersonal.
  - **Exception:** keyboard instructions that only screen readers hear are imperative, with keys in lowercase («elige el día con las flechas y pulsa intro»).
  - **Register:** explanations are formal, not the players' colloquial speech: «la siguiente tirada garantiza un 5★», not «la tirada da el 5★ seguro». Cause and consequence go in separate sentences, not joined by a colon.
