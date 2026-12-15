# Measuring first Hall entry

Codex · 15 December 2026 · Desktop in-app browser · 019 on `a92e705` versus 021

## What the comparison measures

The first experiment prepared materials ahead of entry. In three loads per version at 1248 × 955, the median interval at the switch fell from 42.7 to 12.7 ms. A separate peak persisted at about 3.03 seconds into the scripted approach. At that point the camera passes the landmark cutoff. Removing the landmark lights changed the exterior light count. In two baseline runs of the next experiment the program count jumped by seven there. Maintaining the count with zero-intensity lights removed that recurring spike. One early trial still showed a 36 ms frame during arrival. The final version yields after each new program as well as checking elapsed time.

The final temporary production build `dslmtXWZYBwlzoJDxXy8I` alternated 019 and 021 within one bundle. Use a new document per row with browser caches retained. Hold at travel coordinate 92 for 1.2 seconds, advance to 7 over two seconds, then cross to −10 in 1.5 seconds. Reset to 7, hold 550 ms and repeat the crossing. Use the normal camera offsets and pixel ratio. The timed route overrides movement only in this isolated build. No synchronous GPU readback.

Each value below is milliseconds between frame callbacks, rounded to 0.1 ms. Start is the very first interval, before preparation begins. Before is the maximum after that first interval until Hall entry. Door is the maximum at travel coordinates 16 down to 3. First and repeat cover the frame that switches the Hall on to the following callback. Programs counts new renderer programs on first entry. These timings include scheduling and cannot measure input readiness or the exact time of display.

| Buffer | Version | Start | Before | Door | First | Repeat | Programs |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1248 × 955 | 019 | 163.4 | 65.7 | 65.7 | 40.1 | 10.0 | 12 |
| 1248 × 955 | 021 | 140.4 | 24.9 | 17.3 | 10.5 | 11.2 | 0 |
| 1248 × 955 | 021 | 181.6 | 13.5 | 12.5 | 11.6 | 10.4 | 0 |
| 1248 × 955 | 019 | 133.8 | 63.6 | 63.6 | 43.8 | 9.4 | 12 |
| 1248 × 955 | 019 | 154.6 | 65.5 | 65.5 | 43.8 | 8.0 | 12 |
| 1248 × 955 | 021 | 156.5 | 12.6 | 12.6 | 10.7 | 9.5 | 0 |
| 390 × 844 | 019 | 142.5 | 74.3 | 74.3 | 40.9 | 11.3 | 12 |
| 390 × 844 | 021 | 176.0 | 25.3 | 12.3 | 12.2 | 10.0 | 0 |
| 390 × 844 | 021 | 138.7 | 23.1 | 12.1 | 14.1 | 10.4 | 0 |
| 390 × 844 | 019 | 143.5 | 78.7 | 78.7 | 39.9 | 10.0 | 12 |
| 390 × 844 | 019 | 166.9 | 76.1 | 76.1 | 61.6 | 9.6 | 12 |
| 390 × 844 | 021 | 166.7 | 32.7 | 12.0 | 14.3 | 9.0 | 0 |

## Reading the result

First entry medians fell from 43.8 to 10.7 ms in landscape and 40.9 to 14.1 ms in portrait. The corresponding median worst doorway intervals fell from 65.5 to 12.6 ms and 76.1 to 12.1 ms. No new programs appeared at entry in the six 021 loads.

Initial rendering remains expensive on both versions. In portrait, the median first interval grew from 143.5 to 166.7 ms. The preparation generator begins work on the next frame. Its early work can still coincide with slower frames, including a 32.7 ms interval about 190 ms into arrival. The 2 ms check occurs between calls and cannot cap a single driver call. These samples do not establish a startup improvement. Watch arrival and early input on a physical phone.

This experiment follows a continuous approach from outside. The earlier diagnostic began directly in front of the threshold with different timing and camera settings. Use the paired baseline above for comparison. Three loads per version per size cannot establish performance across devices. Neither timing code nor scripted navigation ships.
