# First entry with incremental shader preparation

17 December 2026 · Codex production checks · Chrome on M1 Metal

Compared merged #75 (`923442b`, build `KvtX2MVz3Yqc_YkqTEBRK`, a) with 027 (`f7da0c6`, build `zXFcuWWRAMEPv4ZLfxxeK`, b). Each row uses a new page. Desktop viewport 960 × 560, or 390 × 844 for p. No sound. Both builds use the same browser-side probe. It samples performance.now() each animation frame and counts program creation, shader and program log queries and buffer uploads. The probe adds overhead. No application instrumentation or GPU readback.

## Procedure

- Short rehearsal. With reduced motion on, reset to the far limit and advance 20 taps to travel coordinate 12. Restore motion, allow 12 frames and hold forward for 1.6 seconds. Reset outside and repeat.
- Continuous walk (w). Start with motion enabled. Hold forward from the exterior for 6.8 seconds, with no resets or motion changes.
- Start and second are the first two frame intervals beginning with initial buffer uploads. Prep is the maximum over frame offsets 15–30. Outside is the maximum after the two startup intervals and before entry. First is the frame containing the first Hall buffer uploads. Repeat is the maximum from 435 to 610 ms after the second input, covering the expected crossing without fresh uploads. All intervals in milliseconds. The two crossing columns use different markers.
- These measurements cover callback spacing, not GPU duration. The [026 experiment](CITADEL_ENTRY_026.md) used renderer start times for its controlled comparison. Compare builds within each method.

| Run | Start | Second | Prep | Outside | First | Repeat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| a1 | 173.6 | 91.1 | 17.3 | 24.4 | 17.5 | 17.0 |
| b1 | 161 | 89.8 | 17.6 | 22.7 | 16.6 | 16.9 |
| b2 | 139.5 | 78.1 | 17.7 | 25.9 | 17.4 | 17.5 |
| a2 | 141.1 | 75.6 | 17.4 | 21.5 | 16.1 | 17.5 |
| a3 | 144.7 | 81.6 | 17.6 | 25.9 | 20.7 | 17.4 |
| b3 | 161.9 | 95.7 | 17.2 | 25.6 | 16.4 | 17.5 |
| bp1 | 157.1 | 87.3 | 17.3 | 28.6 | 17.1 | 17.5 |
| ap1 | 141.0 | 83.2 | 17.5 | 26.3 | 16.9 | 17.0 |
| ap2 | 147.2 | 89.1 | 17.4 | 23.7 | 16.8 | 17.4 |
| bp2 | 145.3 | 90.5 | 17.3 | 25.3 | 15.9 | 17.7 |
| bp3 | 145.8 | 83.3 | 17.7 | 26.6 | 16.6 | 17.6 |
| ap3 | 160.1 | 91.4 | 17.4 | 28.0 | 17.0 | 17.0 |
| aw | 144.6 | 83.7 | 17.7 | 28.9 | 16.6 | — |
| bw | 163.9 | 85.8 | 17.4 | 28.6 | 21.4 | — |
| bpw | 259.6 | 136.5 | 17.3 | 50.2 | 16.5 | — |
| apw | 140.8 | 81.3 | 17.5 | 22.9 | 17.8 | — |

## Interpretation

All eight normal-speed 027 entries moved the 14 program log queries to separate exterior frames. All eight 025 entries performed them at the crossing. Both versions uploaded 712 buffers in landscape and 698 in portrait on first entry. Median short-route first intervals changed from 17.5 to 16.6 ms in landscape and from 16.9 to 16.6 ms in portrait.

The continuous walk was mixed. First entry measured 16.6 → 21.4 ms in landscape and 17.8 → 16.5 ms in portrait. There is one such walk per build per view. The 50.2 ms exterior peak on the 027 portrait walk was frame 4, before the new cache work at frames 16–29. Startup was also unusually slow in that run. The samples cannot explain this variability. The new preparation interval peaked at 17.7 ms across 027 runs. Do not infer a universal speedup or a solved startup problem.

## Short rehearsal with the 026 callback order

The primary probe registers the frame observer at document startup. The earlier 026 reproduction started the frame observer just after pressing forward. To test sensitivity to callback ordering, repeat that original landscape method on both builds. Record the largest interval during the first 1.6-second walk separately from the primary table.

Run order a1, b1, b2, a2, a3, b3. Baseline peaks were 25.8, 29.2 and 28.7 ms, beginning 514–516 ms after input. On 027 they were 21.4, 19.8 and 19.8 ms, beginning 511, 13 and 399 ms after input. Median worst interval fell from 28.7 to 19.8 ms. The second and third optimized peaks were outside the crossing. This metric measures the worst interval during the walk. It is sensitive to when the observer runs.

## Rendering and fallback

With reduced motion emulated, reset to the far limit and use 22, 24, 28 and 36 cumulative forward taps, then 16 back and 16 forward. Captures at the start and each position matched byte for byte across builds in both orientations. Hiding KHR_parallel_shader_compile in desktop Chrome restored the baseline first-use queries and matched all seven baseline landscape images. A separate 40-tap burst on the first observed buffer upload reached the steps in both orientations while preparation was incomplete. This path still pays the outstanding first-use cost.

The unit tests cover cancellation, deduplication, one program per frame, missing hooks, late programs, discarded programs and absent extension support. Browser tests use the installed Three.js version. Recheck the internal hooks after upgrades. Physical phone performance, OS-level reduced motion and context restoration remain unverified.
