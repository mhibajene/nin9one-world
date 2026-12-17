# Window 025 — The Arrival

16 December 2026 · Class B · [Founder direction](FOUNDER_DISPOSITION_CITADEL_025.md)

## What changed

A narrow vertical glow falls away before the sides of the innermost arch. The upper steps catch a grainy reflection that fades across the risers. The step boxes retain their dimensions and use one new shader program. The lighting on the wall uses its existing shader. No extra lights, draw passes or objects.

## What I learned

At the existing eye height the tops of the steps occupy very few pixels. Letting the reflection reach the front edges makes the upper steps legible from the aisle. At the stop the solar rings remain distinct above the empty landing.

## Current experience

The reflection gives the eye a place to settle at the foot of the arches. The illuminated recess may still suggest a way through. Whether a visitor tries to continue is an open question. This is Codex’s visual assessment.

## Repository state

Local runtime `af6b837` compared with accepted 024 at `ac965c3`. Build, typecheck, five existing tests and diff checks passed. The local previews reported a 404 consistent with the earlier missing favicon.

Codex compared muted desktop Chrome on M1 Metal. With reduced motion emulated, advance 24, 29, 32 and 35 cumulative taps from the far limit. Back up three taps and advance three. The two stop captures matched exactly in landscape and portrait. Both stayed still after reduced motion was enabled. Animated water frames differed. Returning outside produced matching views across builds.

Frame callback intervals in ms, median / p95 / maximum. For settled samples, advance from 22 taps to 32 and then to the stop. Allow 145 frames and measure 120 intervals at each position, 024 first. For walking samples, hold forward for five seconds from 20 taps outside, 025 first. This includes the crossing and time at rest.

| View | 024 settled at stop | 025 settled at stop | 024 walk | 025 walk |
| --- | --- | --- | --- | --- |
| 960 × 560 | 16.6 / 19.1 / 26.6 | 16.6 / 17.7 / 19.9 | 16.6 / 18.0 / 51.1 | 16.7 / 18.0 / 61.4 |
| 390 × 844 | 16.6 / 18.2 / 27.0 | 16.7 / 18.3 / 24.7 | 16.7 / 18.0 / 20.2 | 16.6 / 19.0 / 28.7 |

On a repeat landscape walk in reverse build order, 024 measured 16.6 / 21.7 / 73.6 and 025 measured 16.6 / 20.0 / 55.2. The longest intervals started 515 and 511 ms into travel respectively, near Hall entry. Both versions show an early hitch. These short samples cannot isolate the cause, establish a regression or predict phone performance. No startup timing was collected.

## Autonomous moves used

WORLD-ARRIVAL-025 · One of three. The stop, route, 024 crossing, solar window and canon remain unchanged.

## Founder phone check

On 17 December 2026 the Founder reported “phone test completed. working as expected” after using the local Wi-Fi preview of 025 (build `KvtX2MVz3Yqc_YkqTEBRK`, runtime `af6b837`). No issue was reported. Device, browser, orientation, reduced motion and individual route checks were unspecified. Phone frame timing and the cause of the desktop entry hitch remain open.

## Next autonomous direction

Stop for comparison. Investigate the shared entry hitch separately. The planned Vercel rehearsal remains separate and awaits upgrade confirmation. Landscape Gate open.

## Founder decisions

Does the illuminated stone make the landing feel complete while the recess stays mysterious? The Founder authorized a [combined draft](FOUNDER_DISPOSITION_CITADEL_025.md#combined-draft-authorization) with 024. The Founder later [approved merging #75](FOUNDER_DISPOSITION_CITADEL_027.md).

### Hegel review of #75 at `69de74f`

The Founder relayed Hegel’s verdict on 17 December 2026.

> NO OBJECTION — continue autonomous execution.

Hegel reviewed both windows together. The following visual questions remain useful for the next portrait walk.

- Do the darker pier bases still give the entrance enough depth? The Founder approved merging #74. The nearest bases nearly disappeared in Codex’s 023 desktop portrait check. No specific Founder answer about depth was recorded.
- Does the diagonal shaft read as light falling across stone, or as a boundary?
- At the stop, does the lit recess feel like a destination or invite an attempt to keep walking?

### Separate Codex investigation

The 021 and 024–025 timing methods differ. A regression has not been established. Local investigation 026 found that first-use shader work contributed to a delay during a shortened desktop rehearsal. Continuous exterior walks showed no comparable spike. The original 51–74 ms peaks remain partly unexplained. No experimental fix is included in #75.

See the [026 measurements](../validation/CITADEL_ENTRY_026.md).
