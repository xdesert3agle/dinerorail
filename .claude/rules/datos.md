---
paths:
  - "src/state/**"
  - "src/engine/{account,catalog,details,urls,types,defaults}*.ts"
---

# Saved state and external data

| localStorage key | What |
| --- | --- |
| `hsr-jades:v1` | `AppState` (`version: 1`), synced between open tabs. `index.html` also reads it. |
| `hsr-jades:v1:unreadable` | Copy of a saved state that failed to load (see below). |
| `hsr-jades:catalog:v1` | The catalog cache. |
| `hsr-jades:catalog-last-sync` | Last sync attempt (1 min cooldown). |
| `hsr-jades:details:v1` | yatta details, reset when `DETAILS_VERSION` changes. |
| `hsr-jades:details-misses:v1` | What yatta lacks, remembered for 24 h. |

## `AppState`

- **Every load goes through `normalizeState`.** It validates fields, fills defaults and turns quantities into integers. It holds no migrations: saved data is rewritten in the current format on every visit, and the old ones were removed (2026-10-29).
- **Adding a field** means updating `defaultState` and `normalizeState`, plus a store test.
- **Changing the shape of a saved field** needs a conversion in `normalizeState` for the data already saved, or that data falls back to the defaults.
- **Trap:** a state that fails to load (bad JSON, another `version`) is replaced by the defaults, which then overwrite it. Only the copy under `:unreadable` survives. Never bump `AppState.version` without a conversion.
- Deleting or replacing data passes a `Notice` to `onChange`, which offers «Deshacer».

## Requests

- Every fetch passes `AbortSignal.timeout(FETCH_TIMEOUT_MS)`. Background downloads (`prefetchDetails`) go with `priority: 'low'`.
- Every yatta request goes through `yattaUrl`, whose `?vh=` avoids Cloudflare's copies (and 404s) up to 16 days old.
- A new external host goes into `EXTERNAL_ORIGINS` (`urls.ts`), or the build's CSP blocks it.

## Catalog

- The 5★ list comes from nanoka.cc, with Spanish names from yatta.moe. It syncs on Tuesdays at 10:00 local time (`WEEKLY_SYNC`), or with the button.
- A failed automatic sync is retried when the tab becomes visible, on reload, or with the button. So is one where yatta did not answer: the catalog is saved with the names it has and `namesPending`, which makes `syncDue` true.
- No nanoka version is hard-coded as a fallback: nanoka deletes old ones (4.6.54 gave 404 by 2026-12-21). Without the manifest, the saved catalog's version is used.
- Its requests go with `cache: 'no-cache'`: nanoka answers 304 when nothing changed, so syncing again costs about 2 kB instead of 140.
- No `preconnect` to nanoka: measured on 2026-12-21, it saves nothing. nanoka announces HTTP/3 but does not complete it, and Chrome waits 300 ms before using TCP, preconnected or not.
- The app works without a catalog: `NameCombobox` then accepts any text. With one, a free name is an explicit option («Usar «…»»), never what is left on blur.
- **Upcoming characters (`UPCOMING`, `upcoming.ts`)** are the second source: `withUpcoming` puts them before nanoka's, for the plan only. The Cuenta, the cache and the sync keep nanoka's catalog alone.
  - To add one: its line in `UPCOMING` and, if there is one, its photo in `src/assets/characters/<key>.webp` (160×160, centered on the face). Without it, it shows the default avatar. The full posters stay in `originals/` there, out of git.
  - When one comes out under another name, set its `nanokaId`. **Trap:** deleting it or renaming its key instead leaves the saved plan rows as free names.
- With a catalog, `App` keeps every plan row's id and name current (`withCatalogIds`): a beta name in English becomes the Spanish one when yatta publishes it.

## Details and account

- Details come from yatta in Spanish, falling back to nanoka in English at the catalog's version, which `App` passes down. Bump `DETAILS_VERSION` when what is cached changes.
- The account is set by hand or imported from Reliquary Archiver's `profile.json`, which replaces everything, with undo. Trailblazers (ids 8000+) are always dropped, and with the catalog only 5★ are kept.
