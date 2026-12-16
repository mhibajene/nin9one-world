# Window 026 — Hall entry investigation

17 December 2026 · [Founder direction](FOUNDER_DISPOSITION_CITADEL_026.md) · [Measurements and controls](../validation/CITADEL_ENTRY_026.md)

## What changed

Local measurements only. Codex tested two approaches to preparing the Hall before the first draw. All temporary runtime probes have been removed.

## What I learned

The existing preparation compiles materials, but Three.js still queries 14 programs on first use. Resolving one ready program per exterior frame reduced median first intervals from 27.1 to 18.1 ms in landscape and 27.0 to 19.9 ms in portrait in the short rehearsal. Repeating the crossing needed no new program queries or buffer uploads.

## Current experience

The hitch was intermittent. The continuous exterior walks showed no large entry spike with either variant. A pause near the door is a useful stress case. It cannot stand in for every visitor journey. Startup remains separately expensive.

## Repository state

Local investigation on #75 at `69de74f`. Source and tests match that revision. No change to the draft, route, camera, visuals or canon. Desktop Chrome only. Physical phone headroom and first-entry timing remain unknown. Landscape Gate open.

## Autonomous moves used

WORLD-TRACE-026 · One investigation. No production fix shipped.

## Next autonomous direction

Leave the draft with Hegel. If a fix is authorized, evaluate incremental preparation on physical devices and reject it if it shifts the stall earlier or delays input.

## Founder decisions

No decision needed to close this investigation. Any runtime change is a separate decision.
