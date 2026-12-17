# Window 024 — Walking Through Light

16 December 2026 · Class B · [Founder direction](FOUNDER_DISPOSITION_CITADEL_024.md)

## What changed

One existing shaft now falls diagonally from the right across the aisle at z = −28. Its light picks up 48 redistributed dust motes and breaks across the water with the existing ripples. The stone stays fixed. No extra mesh, particles, light, render pass, sound or movement rule.

## What I learned

From the doorway the light is a narrow patch ahead. In portrait it briefly warms much of the right side as the camera passes through. The aisle remains visible. One more forward tap leaves the patch behind and brings the pale seam into view. The two details are close enough that the seam can already be seen beyond the light on approach.

## Current experience

Codex’s reading is that the solar window still leads the walk. The question is whether the diagonal looks like light falling across stone or a line marking a boundary. No unbriefed visitor evidence yet.

## Repository state

Local runtime `0b42fe8` against #74 at `bccace3`. Production build, typecheck, five existing tests and diff checks passed. #74 unchanged. Both previews returned a missing resource warning consistent with the earlier favicon issue.

Codex compared muted Chrome on M1 Metal at 960 × 560 and 390 × 844. With reduced motion emulated, start at the far limit. Match 24, 26, 28 and 29 forward taps. Reverse three taps and advance ten to the steps. Both return captures at 26 matched the initial 26 exactly. Animated pool samples differed while reduced-motion pairs matched. Exterior retreat frames matched 023. A few dust pixels differ at the steps.

Frame callback intervals in milliseconds, median / 95th percentile. One desktop run per version per view. For the moving sample hold forward for 2.4 seconds from 24 taps, motion enabled, 023 first. For the settled sample advance from 22 to 26 taps, allow 145 frames and sample 120 intervals, 024 first.

| View | 023 walking | 024 walking | 023 settled | 024 settled |
| --- | --- | --- | --- | --- |
| Landscape | 16.7 / 18.7 | 16.7 / 18.2 | 16.7 / 17.8 | 16.6 / 18.6 |
| Portrait | 16.6 / 18.5 | 16.7 / 17.8 | 16.7 / 18.3 | 16.5 / 20.9 |

Portrait settled intervals had a higher tail on 024. The walking sample did not repeat that difference. These samples cannot establish mobile headroom or startup cost.

## Autonomous moves used

WORLD-LIGHT-024 · One of three. Stop for comparison. Canon and the existing route remain intact.

## Next autonomous direction

Keep 025 on hold. Physical phone rehearsal awaits Vercel confirmation. Landscape Gate open.

## Founder decisions

The Founder accepted 024 on 16 December 2026 and said “The light feels natural.” Hegel gave NO OBJECTION on [#75](https://github.com/mhibajene/nin9one-world/pull/75) at `69de74f`. In portrait, check whether the warm shaft reads as reflected light or a boundary. The Founder authorized a [combined draft](FOUNDER_DISPOSITION_CITADEL_025.md#combined-draft-authorization) with 025. The Founder later [approved merging #75](FOUNDER_DISPOSITION_CITADEL_027.md).
