# Window 021 — First Hall entry

15 December 2026 · Class B · [Founder direction](FOUNDER_DISPOSITION_CITADEL_021.md)

## What changed

The existing Hall prepares materials while the visitor is outside. Crossing still happens immediately, even if preparation is incomplete. At the near approach, the interaction targets still disappear. Zero-intensity lights maintain the exterior light count until the exterior itself disappears.

## What I learned

Two changes in shader programs occurred within a few steps. Preparing the Hall alone helped at the crossing but left an earlier hitch when the landmarks disappeared. Keeping that light count stable addressed the earlier spike. The [matched measurements](../validation/CITADEL_ENTRY_021.md) separate the two locations.

## Current experience

The composition follows 019. There is no camera hold, extra draw pass, music cue or timed reveal. The [midway water and landing ideas](../vision/CITADEL_HALL_IDEAS.md) are for discussion. The local 020 shadow comparison stays separate.

## Repository state and evidence

Codex tested runtime `61503bb` on `codex/citadel-021-hall-entry` from merged 019 at `a92e705`. Typecheck and all five Node tests passed, including two checks of incremental preparation with a mocked renderer.

In production build `QNe5xbHR_UurAB-68ROEw` I walked the keyboard route with sound off, inspected the entrance and aisle in landscape and saw the solar window and landing together at the portrait stop. I tilted up, recentred, backed out, opened and dismissed the Citadel reflection and entered again. No browser errors were logged. The bright opening still resembles a possible continuation. Whether people expect another room remains an open question.

Median first crossing intervals fell from 43.8 to 10.7 ms at 1248 × 955 and from 40.9 to 14.1 ms at 390 × 844. The first exterior render remains expensive. These are desktop measurements. OS reduced motion, physical touch, browser context restoration, immediate entry before preparation finishes and uninvolved visits are unverified.

## Autonomous moves used

WORLD-ENTRY-021 · One of three. Stop after the entry fix. No visual study implemented, new dependency or canon change.

## Next autonomous direction

On a physical phone after Vercel confirmation, compare fresh arrival, early input, crossing, retreat and re-entry with reduced motion on. Inspect reflection alignment and the solar focus at the stop. Keep the Landscape Gate open.

## Founder decisions

Does the first crossing feel continuous while preserving the dark doorway? Founder acceptance and Hegel review are pending. No merge or release authorized.
