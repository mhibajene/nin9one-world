# Citadel rehearsal and frame timing · 14 December 2026

Codex validation of [the integrated façade](../governance/CITADEL_FACADE_REVIEW_014_017.md) against the [integrated experience plan](../governance/FOUNDER_DISPOSITION_CITADEL_INTEGRATED_EXPERIENCE.md). The Landscape Gate stays open. No visitor or physical phone evidence is claimed.

## Build and method

The merged revision was `ca2d11e2ee4b75150437b14314bd7c2f4c377f09`. Its source, public assets, package manifests and Next configuration matched runtime revision `58a98c5`. The controls rehearsal used the regular production preview `MAj0erl0xScY8Nk6JACTE` on port 3158.

For timing, Codex built an isolated archive of the merged revision on an Apple M1 MacBook Pro (MacBookPro17,1), macOS 27.2.1. The in-app desktop browser ran production build `sDB-iqp1hWfq5E1mQOXso` on port 3159. A temporary change in CitadelTraversal controlled camera travel and recorded consecutive performance.now() readings in the render callback before camera projection. It did not change materials or geometry. The timing code is absent from the regular preview.

- Use the normal centred camera with opening drift settled. Hold route position 92 across Black Water, hold 24 near the façade and traverse linearly from 12 to −8 during the crossing.
- Warm up for six seconds initially and 1.8 seconds before each later sample. Collect six seconds per sample. Rotate the order across three rounds. Restart on resize or a hidden tab.
- Measure milliseconds between render callbacks. Use the middle value or mean of the middle pair for the median and nearest rank for the 95th percentile. Count intervals above 33⅓ ms as a diagnostic. Browser scheduling and other system load can affect these numbers. They do not isolate GPU time or shader cost.

## Frame intervals

Each row is one sample. Duration, median, p95 and longest interval are in milliseconds. The last column counts intervals longer than 33⅓ ms. No outliers were removed.

| Round | View | Duration | Intervals | Median | p95 | Longest | Over 33⅓ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Water | 6000.0 | 600 | 10.0 | 10.5 | 12.0 | 0 |
| 1 | Façade | 6000.2 | 600 | 10.0 | 10.7 | 12.0 | 0 |
| 1 | Crossing | 6000.1 | 595 | 10.0 | 11.4 | 65.8 | 1 |
| 2 | Façade | 6001.7 | 600 | 10.0 | 10.4 | 11.9 | 0 |
| 2 | Crossing | 6000.0 | 600 | 10.0 | 11.6 | 12.1 | 0 |
| 2 | Water | 6001.2 | 600 | 10.0 | 11.1 | 11.9 | 0 |
| 3 | Crossing | 5999.9 | 600 | 10.0 | 11.3 | 12.0 | 0 |
| 3 | Water | 5999.9 | 600 | 10.0 | 11.2 | 12.3 | 0 |
| 3 | Façade | 6000.1 | 600 | 10.0 | 11.6 | 12.1 | 0 |

The viewport and drawing buffer were both 920 × 560 throughout timing. All nine medians were 10.0 ms. This uniform cadence may reflect browser scheduling. It cannot establish spare rendering capacity or describe Window 018. Of 5,395 measured intervals, one exceeded 33⅓ ms. It reached 65.8 ms on the first crossing. Subsequent crossing maxima were 12.1 and 12.0 ms. The cause of the first spike is unknown. The near façade had no consistent median penalty on this setup. The result cannot predict phone performance or establish how much time the stone shader uses. Existing shadow map deprecation warnings appeared in the timing build.

## Continuous desktop route

One fresh in-app browser tab, using the home link, pointer and keyboard on the regular preview. The route stayed on the same page after entry.

| Check | Observation |
| --- | --- |
| Arrive | Three unknown presences appeared with the sound control off. Toggling it on and back off changed the control and status text. Audio quality was not assessed. |
| Explore | Clicking the tower opened *At the Centre*. Return to the World restored the identified Citadel. On approach at 920 × 560, the nearer broad left support and two narrower right braces were distinguishable. At maximum tilt I saw faint sky detail without a straight boundary. |
| Cross | Clicking Recentre restored the forward view. Up Arrow carried the camera through the rounded dark bays and the Hall instructions appeared. |
| Reach the destination | After advancing to the stop and tilting up, Home restored the landing and solar window together. Both remained visible at 390 × 844. |
| Return | Down Arrow carried the camera outside. The Citadel was still identified alongside two unknown presences. |

No console errors or input failures prevented this visit. In portrait at the far exterior limit, the foreground causeway ends in a sharp horizontal edge across the reflection. The lit Hall recess can also suggest another passage. Check both during the separate phone rehearsal. No visual changes were made.

## Remaining evidence

Physical touch, reduced motion at OS level, phone frame timing, comfort and uninvolved visitor behaviour are untested here. The [phone rehearsal](../governance/FOUNDER_DISPOSITION_CITADEL_INTEGRATED_EXPERIENCE.md#physical-phone-rehearsal) is deferred until the Founder confirms the Vercel upgrade is complete. After confirmation, repeat the same five checks, including slow two-finger tilt, pinch and Recentre. Record build, browser, orientation and any unintended travel. A desktop viewport override cannot establish those results. No release or additional work window follows from this rehearsal.
