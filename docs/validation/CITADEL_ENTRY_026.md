# Hall entry investigation

17 December 2026 · Codex local measurements · [Scope](../governance/FOUNDER_DISPOSITION_CITADEL_026.md) · #75 at `69de74f`

## Reproduction on the phone-tested build

Desktop Chrome with Metal on Apple M1. Build `KvtX2MVz3Yqc_YkqTEBRK`. New page for each pair. Count WebGL calls in the browser and measure animation callback intervals with performance.now(). Set the start at travel 12 with reduced motion, enable motion and hold forward for 1.6 seconds. Reset outside and repeat. The camera crosses z = 3 about 0.51 seconds into this walk. Counting calls adds overhead.

| View | First peak (ms) | Start of peak (ms) | Repeat peak (ms) | Time in program and shader log queries on first walk (ms) |
| --- | ---: | ---: | ---: | ---: |
| 960 × 560 | 39.4 | 514 | 21.3 | 15.4 |
| 960 × 560 | 29.3 | 515 | 18.9 | 7.0 |
| 960 × 560 | 40.3 | 515 | 18.2 | 14.3 |
| 390 × 844 | 40.5 | 515 | 18.5 | 15.4 |

Each first walk saw zero new WebGL programs, 14 program log queries, 28 shader log queries and 712 buffer uploads in landscape or 698 in portrait. All four counts were zero on repeat walks. The earlier 024 and 025 measurements were larger on some runs. The timing of the peak agrees across those tests and this one.

## Why preparation leaves work behind

The existing prepareHall generator calls WebGLRenderer.compile incrementally for Hall materials. In the installed Three.js implementation, WebGLProgram.getUniforms and getAttributes defer onFirstUse until a draw needs them. That routine reads program and shader logs and populates uniform and attribute caches. A long query may include waiting for earlier graphics work. These measurements cannot allocate all elapsed time to the driver or identify a single expensive shader.

An exploratory one-pixel scissored draw during approach took 73.7 ms on one run. Moving the entire first draw earlier risks moving the hitch with it. Delaying Hall visibility to z = −4 produced 14 new programs on that draw, so that altered scene is unsuitable as a matched control.

## Controlled comparison

Temporary production build `98U-ToNhBNCjh9tzB1-Fn`. Both variants recorded camera position, Hall visibility, renderer counts and performance.now() immediately before and after render. No individual WebGL call wrappers in the table below. Normal runs use the existing preparation. Prime runs collect distinct prepared Hall programs and ask at most one ready program per exterior frame for its uniform cache. Leave diagnostics enabled. Entry never waits for the queue. Both variants keep the original camera, lights, visibility threshold and geometry.

Use the same 1.6-second walk twice per page. Each row is a fresh page. The p suffix denotes desktop portrait. The first two columns after the run name measure startup. The next column covers the maximum interval during frames 15–28, counting from zero. First and repeat measure from the first visible Hall render start to the next render start. Render duration measures elapsed time inside the renderer, including possible driver waits. All times in ms. These samples measure neither time to display nor phone GPU headroom.

| Run | Start | Second | Early max | First | Render | Repeat | Repeat render |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| normal-1 | 163.7 | 86.4 | 17.7 | 28.6 | 27.5 | 16.1 | 2.0 |
| prime-1 | 137.5 | 74.8 | 17.5 | 18.1 | 9.6 | 16.5 | 1.4 |
| prime-2 | 138.3 | 76.5 | 17.6 | 17.6 | 9.3 | 17.1 | 2.0 |
| normal-2 | 139.3 | 75.3 | 17.3 | 27.1 | 26.1 | 16.7 | 2.1 |
| normal-3 | 140.4 | 77.9 | 17.6 | 20.6 | 19.7 | 17.4 | 1.9 |
| prime-3 | 141.0 | 77.0 | 17.6 | 18.9 | 10.1 | 16.4 | 2.4 |
| prime-p1 | 134.6 | 76.7 | 18.6 | 19.3 | 10.9 | 15.4 | 3.3 |
| normal-p1 | 131.1 | 76.3 | 18.6 | 27.0 | 25.8 | 14.7 | 3.4 |
| normal-p2 | 128.7 | 74.7 | 18.2 | 27.0 | 25.9 | 17.9 | 2.5 |
| prime-p2 | 128.4 | 74.8 | 17.8 | 19.9 | 11.3 | 15.4 | 3.8 |
| prime-p3 | 129.4 | 74.3 | 18.4 | 20.2 | 11.6 | 18.0 | 3.4 |
| normal-p3 | 131.5 | 76.6 | 18.7 | 27.8 | 26.6 | 14.7 | 3.2 |

The median first interval fell from 27.1 to 18.1 ms in landscape and from 27.0 to 19.9 ms in portrait. All 12 pages finished standard preparation before crossing. All six prime runs resolved 14 programs during frames 15–28. The largest measured individual cache preparation was 0.7 ms. The first two startup intervals remained expensive in both variants.

A separate landscape pair counted individual WebGL calls. Normal entry had 14 program and 28 shader log queries, together taking 14.5 ms. Prime entry had zero. Both entries still issued 712 buffer uploads, created 184 vertex arrays and drew the same number of objects. This isolates a substantial first-use cost without ruling out other costs.

## Continuous approach

On fresh pages with normal motion throughout, hold Arrow Up from the exterior until the camera passes z = −10. No jumps, motion preference changes or reset at the door. One run per cell.

| View | Normal first interval / renderer ms | Prime first interval / renderer ms |
| --- | ---: | ---: |
| Landscape | 16.0 / 11.8 | 18.5 / 9.9 |
| Portrait | 15.5 / 10.6 | 16.9 / 6.6 |

Across these four walks the largest interval with −10 < z < 15 was 18.9 ms. There was no large hitch to remove. The prime variant spent less time inside the renderer but its first interval was slightly longer. The shortened rehearsal and a continuous visit differ in elapsed time, input and motion state. They cannot be pooled into a single performance claim.

A final landscape control kept motion enabled throughout. Advance to z = 12, allow 240 frames for the camera to settle, then walk through. Two normal first intervals were 18.4 and 28.0 ms. One prime interval was 17.8 ms. The motion preference change is therefore unnecessary for a slow first draw. The samples are too few to attribute variability to a particular movement pattern.

## Recommendation

Keep #75 unchanged. First-use program setup is a demonstrated contributor in the shorter rehearsal. Avoid a full early draw. If pursuing a fix, test one ready program per frame with a safe fallback when preparation is incomplete or parallel shader compilation is unavailable. The diagnostic used Three.js renderer internals, including the material’s currentProgram, isReady and getUniforms. These are version-sensitive. Protect their use or prefer a supported alternative. Keep shader diagnostics enabled.

Repeat with immediate input, reduced motion throughout and physical phones. Measure the slowest approach frame alongside the first crossing, repeat crossing and the two startup frames. No conclusion about the specific cause of the earlier 51–74 ms peaks follows from the smaller spikes here. The original runs did not record individual calls.
