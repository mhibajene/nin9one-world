# Window 023 — The Hall in Shadow

16 December 2026 · Class B · [Founder direction](FOUNDER_DISPOSITION_CITADEL_023.md)

## What changed

The side walls, pier bases and reflected bays now share a pattern of light and shade along the Hall. Cool reflections are softer and gold glints are less frequent in the darker water. The existing shafts and the solar halo narrow. The seam, dry aisle, movement, animated clock and entry preparation stay intact.

## What I learned

The repeated bright bases used to form a strip along each side. Breaking up that strip makes the gold rings easier to distinguish. The cost is that the nearest piers can almost disappear at entry.

## Current experience

From the entrance the aisle holds the centre. In portrait the pale fracture still crosses the left edge in the forward view. At the steps, more dark wall separates the window from the arches. This is Codex’s observation. Visitor attention remains untested.

## Repository state

The local comparison used 023 at `271b297` against 022 at `006eade`. After #73 merged at `69f8e7a`, Codex verified that rebased runtime `93b8269` matches the tested source. Build, typecheck, five tests and diff checks passed. No new lights, geometry, passes or dependencies.

Codex compared production builds in muted desktop Chrome on M1 Metal. With reduced motion emulated, reset to the far limit and advance 24, 28 and 36 cumulative forward taps for entrance, seam and steps. Checked retreat and re-entry. The exterior retreat images matched across builds. At rest, two captures with reduced motion enabled matched in each framing. With motion on the water changed. Both builds returned a favicon 404.

For timing, start at 22 taps, turn motion on, advance six taps and then eight more. At each stop allow 145 frames to settle and sample 120 successive animation callback intervals using performance.now(). One run per build, 022 first. Values in milliseconds.

| View and position | 022 median / p95 | 023 median / p95 |
| --- | --- | --- |
| 960 × 560 seam | 16.7 / 18.5 | 16.9 / 18.5 |
| 960 × 560 steps | 16.7 / 18.7 | 16.7 / 18.0 |
| 390 × 844 seam | 16.7 / 18.6 | 16.7 / 18.5 |
| 390 × 844 steps | 16.9 / 18.4 | 16.7 / 18.4 |

The samples show similar desktop cadence. They cannot establish GPU headroom, first-entry timing or phone performance.

## Autonomous moves used

WORLD-SHADOW-023 · One of three. Stop after this local study. Canon and the route are unchanged.

## Next autonomous direction

Compare the nearest piers and the solar rings before changing anything else. At the time of the 023 review, 024 and 025 were on hold. The Founder subsequently authorized separate local comparisons. Phone rehearsal awaits Vercel confirmation. The Landscape Gate remains open.

## Founder decisions

Do the darker pier bases still give the entrance enough depth? The Founder gave no separate answer on depth. The Founder [approved the merge](FOUNDER_DISPOSITION_CITADEL_023.md#merge-authorization) on 17 December 2026.

### Hegel review at `bccace3`

The Founder relayed Hegel’s verdict on 17 December 2026.

> NO OBJECTION — continue autonomous execution.

The verdict covers Window 023 only. Hegel flagged the depth of the nearest pier bases at entry, especially in portrait. He also confirmed that the earlier #73 verdict covers the merged version.

### Codex portrait follow-up

Desktop Chrome at 390 × 844 with reduced motion emulated. The nearest bases nearly disappear, but narrow blue reflections separate the piers from the water. The aisle stays legible, the left seam is visible on approach and the solar rings remain distinct at the stop. Codex recommends retaining the current light pending a physical phone check.

Phone headroom and first-entry timing on this revision remain unverified. The later [025 comparison](FOUNDER_REVIEW_CITADEL_EXPERIENCE_025.md) found an early hitch in both 024 and 025. Those measurements cannot establish 023 crossing performance.
