---
paths:
  - "src/engine/**"
---

# Engine (`src/engine/`)

Pure, framework-free logic, with its tests next to it. The tests run in the `Europe/Madrid` time zone, so date tests behave the same in CI.

## One place for each thing

- **`rules.ts`:** every game constant and the banner model (`BANNERS`). Put new ones here and build help texts from them.
- **`effectivePity` (`pulls.ts`):** the only place that limits the pity.
- **`eventTiming`/`countedEvents` (`calculate.ts`):** whether a dated event counts. The calculation and the card's total share them.
- **`findByName` (`catalog.ts`):** the one definition of «same name». `entryOf` finds a plan row's entry by `entryId`, falling back to its name.
- **`urls.ts`:** every external address.
- **`dates.ts`:** dates are UTC day numbers, and `weekday` 0 is Monday, not JS's Sunday.
- **`UPCOMING_PATHS`:** announced Paths not yet in the game, used only by the key dates. When one comes out, it moves to `PATHS` with nanoka's `baseType` as its id.

## Units

- Everything is computed in Jades (1 pull = 160) and shown in pulls. A Special Pass is 1 pull.
- Oneiric Shards convert 1:1. Each switch rules only its own card: `includeShards` for the inventory ones, `includePacks` for the packs.
- Undying Starlight converts at 20 = 1 pass. The remainder carries into planning.

## Income (`buildEvents`)

- It counts dated events from **tomorrow through the target date**. Today's income is assumed to be already in the current resources.
- A source with `pendingNow` also counts today (`canBePending`; never for per-patch sources). Shard packs count today.
- `perPatch` fires only at the starts in the user's patch table. Future patches are never extrapolated.

## Pity and planning (deterministic worst case)

- `settings.hardPity` («tiradas por 5★»; 80 and 70 by default) is the maximum pity. The current pity runs from 0 to that maximum − 1.
- The saved pity is kept as typed and only limited on reading, so lowering the maximum and raising it again keeps it, and typing «80» in Configuración (which passes through «8») loses nothing.
- Each target costs the maximum, and losing the 50/50 doubles that. The first row of a kind subtracts the current pity, or wins outright if `guaranteed[kind]` is set.
- **Starlight refund (`countStarlight`):** what each 5★ gives plus the expected 4★ refund (13 % per pull on the character banner, 14.8 % on the light cone one). It carries over between rows, and a target's own refund never pays for its own row.
  - The target's 5★ gives by its copy: a light cone 40; a character 0 if new, 40 from E1 to E6, 100 past E6. A row without a known copy counts as new, the safe side.
  - The 5★ lost to the 50/50 is assumed repeated: 40.
  - The plan, the simulation and `guaranteedNeeded` all take `copies`, so they agree.
- **The dupe is never stored:** `planCopies` derives each row's copy from the plan order, after the owned copies (Eidolon + 1).

## Odds (Monte Carlo)

- Official consolidated rates, which the tests check: characters 0.6 % base, soft pity from 74, hard at 90, 50/50; light cones 0.8 %, from 66, hard at 80, 75/25.
- Losing the 50/50 or 75/25 can still give the featured 5★ (1 in 8, `FIFTY_FIFTY_POOL`): 56.25 % / 78.125 % in all, which gives the official 1.113 % / 1.534 %.
- `simulatePlan` runs 10,000 seeded runs from a precomputed CDF. It must stay cheap enough for every keystroke.
- `guaranteedNeeded` is the worst possible luck at the game's limits, not Configuración's. It only gates 100 % and is not shown as a figure.

## Key dates

- `KEY_DATES` is hand-maintained. Unpublished dates are estimated at `PATCH_LENGTH_DAYS` per version.
- Characters that can be planned come from `UPCOMING` (`upcoming.ts`), so their name and Path are written once.
- `paths` is each character's Path when known: several means one of them, and `pathUnsure` marks a rumor.
