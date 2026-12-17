# Window 027 — Hall Entry Optimization

17 December 2026 · Class B · [Founder direction](FOUNDER_DISPOSITION_CITADEL_027.md) · [Measurement record](../validation/CITADEL_ENTRY_027.md)

## What changed

When parallel shader compilation is available, the Hall uses spare approach frames to prepare the uniform and attribute caches that Three.js normally fills at first use. Each frame checks at most one distinct program. Late or missing programs take the ordinary path. Entry takes priority and abandons any remaining preparation.

## What I learned

All 14 program log queries moved off the first Hall frame in the measured normal-speed entries. Buffer uploads remain. In the short landscape rehearsal used in 026, the median worst interval fell from 28.7 to 19.8 ms. The continuous walks were mixed. One landscape crossing was slower and one portrait run had a 50.2 ms exterior frame before cache preparation began. The data do not establish that every hitch is resolved.

## Current experience

Matched desktop captures of the exterior, passage, Hall, seam, stop and return were identical. No camera hold, new visual effect, sound, route or canon change. Early input still works. No visitor or physical phone result for 027.

## Repository state

Runtime `f7da0c6` follows #75 at `923442b`. Production build, typecheck, eight tests and diff checks passed locally. The draft includes the prior 026 investigation record. The optimization uses version-sensitive Three.js program hooks. Shader diagnostics remain enabled.

## Autonomous moves used

WORLD-ENTRY-027 · One of three. Stop for Founder and independent review.

## Next autonomous direction

Compare a fresh approach with immediate movement, a pause near the doorway and a repeat crossing on a physical phone. Check for stalls outside as well as inside. The Landscape Gate remains open.

## Founder decisions

Founder acceptance and Hegel review pending. No merge or release authorized for 027.
