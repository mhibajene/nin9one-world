# Window 022 — Submerged seam

15 December 2026 · Class B · [Founder direction](FOUNDER_DISPOSITION_CITADEL_022.md)

## What changed

At the left edge of the Hall aisle a pale mineral fracture crosses under the gold trim and into the pool. The stone and water sample the same line near z = −45. The pool uses the existing ripple clock and a shallow refraction offset. The dry stone has no time input. No added mesh, draw pass, dependency, sound or interaction.

## What I learned

The angle matters as much as brightness. Running the fracture back towards the arriving visitor gives it room to spread across the water in landscape. Portrait crops its outer end first, but the join stays in view without looking down.

## Current experience

Look low on the left a few steps into the Hall. Gold glints interrupt the pale line. Walk past and the detail falls below the frame. The solar window remains the strongest light. This is Codex’s reading. Whether anyone slows down of their own accord remains untested.

## Repository state

PR #72 merged into main at `0a60be3`. The rebased 022 runtime at `10f60ee` matches the tested source at `8736662`. The separate 020 lighting study is excluded.

Codex checked the production build, typecheck and five existing tests. In muted desktop Chrome on M1 with reduced motion emulated, start at the far limit and issue 24, 28, 29 and 36 cumulative forward key taps. Compare 021 and 022 at 960 × 560 and 390 × 844. At 28 taps the differences above five channel values were confined to the lower left in both views. At the stop no pixels exceeded that threshold. Retreat ten taps from the midpoint and return ten. Both views matched the original midpoint within the same tolerance.

A fixed-camera check found identical frames with motion enabled on 021 and the initial study. Fiber copied the time uniform. Passing the clock at material construction restored motion to both pools. In the final landscape sample pair, 314 pixels changed by more than five levels in the water sample (x 295–350, y 512–529) and zero in the stone sample (x 410–446, y 493–501). Switching reduced motion on produced identical screenshots at rest. This checks motion only. It does not establish frame timing. Both previews lack a favicon.

## Autonomous moves used

WORLD-SEAM-022 · One of three. Stop here. The study preserves canon and the existing route.

## Independent review and follow-up

### Hegel review of #73 at `006eade`

The Founder relayed Hegel’s verdict on 16 December 2026.

> NO OBJECTION — continue autonomous execution.

Hegel found the seam stays on the existing aisle and left pool, adds no route or room and leaves its meaning open. The review applies to 022 only.

### Physical phone rehearsal after Vercel confirmation

1. Walk in portrait. Does the seam suggest a side path or compete with the solar window?
2. Does the cyan tint fit the obsidian and gold?
3. With reduced motion enabled, do both pools stay still?
4. Check the first crossing for a hitch. Separately measure the initial exterior frame against the earlier desktop range of roughly 140–180 ms.

### Later Codex timing evidence

The local 023 comparison sampled 022 with both pools moving on M1 desktop Chrome. At the seam and steps, median frame intervals were 16.7–16.9 ms across landscape and portrait. Each sample covered 120 settled intervals. Startup, first crossing and physical phone performance remain unmeasured for 022.

## Founder decisions

The Founder accepted 022 and [authorized merging #73](FOUNDER_DISPOSITION_CITADEL_022.md#merge-authorization). It merged at `69f8e7a`. The Landscape Gate remains open.
