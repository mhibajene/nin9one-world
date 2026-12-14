# Window 019 — The Reflecting Hall

14 December 2026 · Class B · [Opening decision](FOUNDER_DISPOSITION_CITADEL_019.md)

## What changed

Dark water now surrounds the pier bases on both sides of a five-unit dry aisle. Its ripples break up cool reflections and small gold highlights. A smoother band of reflected light crosses the joints and fractured gold in the obsidian. Two additional shafts cross the Hall at different depths. The walls and pier bases pick up a cool wash near the water.

## What I learned

The contrast between moving water and a still reflection helps separate the walking surface from the pools. A small downward tilt shows the water best. The shader estimates the reflections from the bay spacing and eye position, so a reflection may diverge from the exact shape of a support. The light on the bases is static. There is no second scene render.

## Current experience

In my landscape and portrait checks, the centre remained warm and the sides cooler. In portrait the water occupies smaller wedges beside the aisle. The solar window and the dark opening below it still dominate. The aisle ends at the existing steps and the visitor still stops short of them.

The exterior, entrance, crossing, controls and room dimensions are unchanged. No additional rooms, trophy, canon, imported assets, dependencies or audio changes.

## Repository state and evidence

Branch `codex/citadel-019-reflecting-hall` from `c7348cd`. Codex checked runtime `715a8cf`. Production build `q0LFzYdvFlLj12ZGIYNa9` and typecheck passed. All three existing gesture tests passed. A temporary component check with a mocked frame callback verified pool boundaries, shared clock, exterior pause, capped updates and freezing under reduced motion. This did not exercise a device accessibility setting.

I walked the production route by keyboard to the stop, returned to the exterior and entered again. The production console showed no errors at the stop.

Codex compared the 018 and 019 Hall components in one temporary production build (`mBt04bgxYevw8EcqvIj3E`). A desktop browser at 390 × 844 rendered 1170 × 2532 pixels at forced DPR 3. Three rounds alternated variant order within each view. Each sample ran 3.2 seconds after warmup (4 seconds initially, then 1.2 seconds). The scripted travel coordinate moved from 4 to −16, then separate samples held at −32 and −62 with a pitch offset of −0.12 radians throughout. Normal portrait camera offsets still applied.

Values in ms are medians across three runs of each statistic. Render time includes a synchronous one-pixel readback after each render, which forces a wait for graphics work and adds overhead. Frame intervals include scheduling. This desktop stress test cannot establish phone performance. No instrumentation ships.

| View | Hall | Frame median / p95 | Render median / p95 | Intervals over 33⅓ ms / total |
| --- | --- | --- | --- | --- |
| Crossing | 018 | 10 / 11.9 | 7.7 / 9.9 | 2 / 948 |
| Crossing | 019 | 10 / 11.7 | 8.1 / 10.6 | 3 / 948 |
| Mid-Hall | 018 | 10 / 11.1 | 8.9 / 10.5 | 0 / 960 |
| Mid-Hall | 019 | 10.3 / 11.8 | 9.8 / 11.3 | 0 / 924 |
| Stop | 018 | 9.9 / 12.3 | 8.6 / 10.1 | 0 / 959 |
| Stop | 019 | 10.5 / 12.6 | 9.9 / 11.7 | 0 / 926 |

The largest median render increase was 1.3 ms at the stop. Both versions showed occasional long intervals at the crossing (maxima of 57.2 ms in 018 and 44.3 ms in 019). The samples cannot isolate the cause.

## Autonomous moves used

1. WORLD-POOLS-019 · `d9e6488` and `715a8cf`. Live inspection caught an invalid double minus in the first bay calculation. Parenthesising the negative coordinate fixed shader compilation.
2. WORLD-AISLE-019 · `1cac5dc`. Dry stone, broken solar reflection and restrained edging.
3. WORLD-LIGHT-019 · `eb0be81`. Overhead light and cool lower surfaces.

## Next autonomous direction

Stop at three moves. Physical portrait rehearsal with reduced motion remains deferred until the Founder confirms the Vercel upgrade. Check the full route in both directions, including doorway clarity through the mist, the approach line and motion at the waterline. The Landscape Gate remains open.

## Independent review

The Founder relayed Hegel’s **NO OBJECTION — continue autonomous execution** for [#71](https://github.com/mhibajene/nin9one-world/pull/71) at [`431b3af`](https://github.com/mhibajene/nin9one-world/commit/431b3afa99eff06918f87a4abf57361da93b0603). Hegel found the pools stayed within the existing Hall and recommended checking phone performance before further Hall or atmosphere work.

Median desktop render cost rose about 5% at the crossing and 15% at the stop. The crossing outliers warrant investigation. The warmed samples cannot establish whether a hitch happens only on first entry or whether the pools cause it.

## Physical phone checks

Pending Founder confirmation of the Vercel upgrade. Use a physical phone in portrait with OS reduced motion enabled. Record the device, OS, browser, preview URL and revision. Run the same 019 build throughout.

1. From a fresh load, cross into the Hall, walk to the stop, retreat and re-enter without reloading. Record any visible hitch separately at first entry, repeat entry and the stop. Capture frame intervals if available.
2. Follow one pier base as you move forward and back. Check whether its reflected shape slides away from the base independently of the ripples. Confirm water motion stops at rest.
3. Recentre at the stop. Record what draws the eye first and whether the cool wash competes with the solar window. The Founder decides whether the cool colour belongs in the obsidian and gold palette.

Physical performance, OS reduced motion and uninvolved visitor evidence remain unverified. The Landscape Gate stays open.

## Founder decision

The Founder [accepted Window 019 as presented](FOUNDER_DISPOSITION_CITADEL_019.md#founder-acceptance) on 14 December 2026 at `8e14d06`. Physical phone checks remain outstanding. The Founder subsequently [authorized merging #71](FOUNDER_DISPOSITION_CITADEL_019.md#merge-authorization). No release authorized.
