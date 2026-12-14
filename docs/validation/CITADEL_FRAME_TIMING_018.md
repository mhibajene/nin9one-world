# Window 018 · Desktop frame stress test

14 December 2026 · Codex measurement · Apple M1 MacBook Pro, macOS 27.2.1, in-app browser.

## Method

A temporary production build (`iPuwhvbWknNFldVj7-RQo`) used [#70 at `30c51b5`](https://github.com/mhibajene/nin9one-world/pull/70/commits/30c51b5151653711491153d76294be2ef84e6eca). The only two runtime components that differ from `ca2d11e` are CitadelApproach and CitadelFog. The fixture selected three variants in the same canvas.

- **Base** used both components from `ca2d11e`.
- **018** used both reviewed components.
- **No mist** kept 018 paving, particles and the other haze layers. Only the six new low mist planes were omitted.

The desktop portrait viewport was 390 × 844 with a forced pixel ratio of 3, giving a 1170 × 2532 drawing buffer. To throttle the render pipeline the fixture forced the CPU to wait on a synchronous one-pixel WebGL readback after every scene render. This intentionally removes normal CPU/GPU overlap and stresses a larger buffer than the previous desktop run. It is a synthetic workload. It does not emulate phone hardware, thermal throttling or browser CPU slowdown. The measurements include driver and readback costs. Do not convert them into expected phone FPS or compare them directly with #69’s callback intervals.

For each of three rounds, hold the normal settled view across the water at route position 92, hold near the façade at 24, then cross from 12 to −8 linearly. Use the normal portrait projection. For each view rotate all three variants, shifting the starting variant by one for each successive view and round. Warm up for four seconds on first entry and 1.2 seconds per subsequent sample. Record about 3.2 seconds per sample. Restart on resize or tab hiding.

Measure intervals between traversal callbacks with performance.now(). Separately measure elapsed time from entering the renderer to readback completion. Use the middle value or mean of the two middle values and nearest-rank p95. The first render in each sample has no prior interval. The fixture ran outside the repository. It adds no production telemetry or rendering changes.

## Results

Each entry gives the median of three sample medians and the median of three sample p95s in milliseconds. These are summaries across repeated runs, not percentiles of pooled frames.

| View | Base interval | 018 interval | No mist interval | Base render + readback | 018 render + readback | No mist render + readback |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Water | 14.00 / 20.2 | 14.15 / 19.5 | 14.80 / 19.9 | 13.70 / 19.8 | 13.60 / 19.2 | 14.60 / 19.7 |
| Façade | 15.30 / 18.9 | 14.60 / 19.0 | 16.10 / 19.2 | 15.05 / 18.5 | 14.30 / 18.6 | 15.90 / 18.8 |
| Crossing | 10.10 / 12.3 | 10.00 / 13.0 | 10.10 / 13.6 | 9.10 / 12.0 | 8.55 / 12.5 | 9.10 / 13.1 |

The exterior samples moved beyond the previous 10 ms cadence. Crossing medians still cluster around 10 ms. The crossing p95 rose 0.7 ms against base and was higher than base in all three rounds. Removing low mist did not eliminate that increase. The façade result varied more between rounds than the typical difference between variants. There is insufficient evidence to attribute a slowdown to the mist or to claim that removing it improves performance.

All 2,264 full 018 intervals were below 33⅓ ms, with a maximum of 22.6 ms. The only interval above that diagnostic threshold was 43.7 ms in the first no-mist crossing. Keep the current visual treatment for Founder review. Repeat in portrait on a physical phone with reduced motion after the Founder confirms the Vercel upgrade. Check the doorway against the mist and record any visible stutter.

## Per-sample evidence

Rows are in execution order. Round, view and variant use zero-based indices. Views are water, façade and crossing. Variants are base, 018 and no mist. Times in milliseconds.

```csv
round,view,variant,duration,intervals,median,p95,max,render_median,render_p95,render_max,over_33_333
0,0,0,3206,212,14,20.3,22,13.8,20,21.6,0
0,0,1,3206,214,14.15,19.5,21.5,13.6,19.2,21.2,0
0,0,2,3201,212,14.8,19.8,21.1,14.6,19.6,20.7,0
0,1,1,3189,232,13,18.6,20.7,12.7,18.2,19.8,0
0,1,2,3201,207,16.1,19.2,20.8,15.9,18.8,20.3,0
0,1,0,3203,235,12.9,18.9,19.5,12.6,18.5,19.3,0
0,2,2,3191,303,10.1,13.6,43.7,9.3,13.1,42.7,1
0,2,0,3194,312,10.1,12.6,14.4,9.1,12.2,14.1,0
0,2,1,3194,311,10,13.4,18.1,7.7,12.3,14.1,0
1,0,1,3207,207,15.9,19.7,20.4,15.6,19.4,20.2,0
1,0,2,3194,209,15.4,20.1,21.6,15.1,19.8,21.2,0
1,0,0,3203,211,14.1,20.2,21.4,13.7,19.8,21,0
1,1,2,3201,202,16.4,19.6,20.5,16.1,19.2,20.1,0
1,1,0,3192,219,15.3,19.1,19.6,15.05,18.6,19.2,0
1,1,1,3205,214,15.65,19.5,22.6,15.3,19.1,22.1,0
1,2,0,3206,315,10.1,12.3,14.6,9.1,12,14.2,0
1,2,1,3195,311,10.1,12.7,15.8,8.7,12.5,15.4,0
1,2,2,3200,310,10,13.2,15.6,9.1,13,15.5,0
2,0,2,3199,211,14.8,19.9,21.1,14.55,19.7,20.8,0
2,0,0,3201,217,13.5,19.9,20.7,13.2,19.6,20.7,0
2,0,1,3193,240,12.4,18.9,20.5,12.2,18.7,20.3,0
2,1,0,3191,211,16,18.9,19.8,15.7,18.5,19.3,0
2,1,1,3200,224,14.6,19,20.7,14.3,18.6,20.2,0
2,1,2,3207,225,14.5,19.1,20.3,14.2,18.7,20.2,0
2,2,1,3193,311,10,13,15.4,8.55,12.7,14.9,0
2,2,2,3208,307,10.1,13.9,15.4,9.1,13.4,15,0
2,2,0,3190,314,10.05,12.3,14.9,9.3,11.9,13.2,0
```
