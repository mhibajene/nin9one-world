# Window 010 — Light on the Approach

Class B draft, 14 December 2026. Hegel’s independent review is pending.

## What changed

The nearest two supports catch more light on their dark faces and fractures. Small ripples disturb the reflected light on Black Water while preserving its centre. Warm highlights break across the folds of the surrounding banks. The [material studies](../vision/CITADEL_MATERIAL_STUDIES.md) informed these changes. No Blendkit files were imported. Gold accents, traversal, the Hall and canon are unchanged.

## What I learned

The water makes the clearest difference. The smooth reflection now breaks into small horizontal bands without losing the path of light toward the entrance. The support change is subtle. I could still pick out the emblem sooner than the doorway at distance. I cannot conclude that first-time visitors will find the way in sooner.

## Current experience

The lit shoulders separate some overlapping ridges, especially in landscape. The skyline still has repeated angular peaks. The Citadel retains the strongest silhouette. At the threshold the view narrows to the dark opening, then the solar window fills about two thirds of the portrait width.

## Repository and evidence

Base `5345f5a` (merged PR #58). Branch `codex/citadel-010-light-on-the-approach`. Final runtime `ccaf01f`. No active ticket. Codex ran TypeScript checks at each move, a production build at the final runtime and live development checks on port 3149 at 390 × 844 and 1100 × 620.

1. `f01f443` — The entrance pair stayed dark against the gold in both views. The oblique highlights were subtle. Camera positions varied between checks, so this is a qualitative comparison.
2. `11be570` — The reflection showed fine bands in portrait and landscape. An offset upward look exposed a straight boundary across the upper sky. Its origin is unconfirmed.
3. `ccaf01f` — Inspected centred and offset landscape views, then crossed into the Hall in portrait and retreated to the exterior. No console errors observed.

The water shader holds its time input at zero under reduced motion. A live reduced-motion check, physical touch, sustained frame timing, bundle size comparison and participant observation remain outstanding. No external assets or dependencies were added.

## Autonomous moves used

1. WORLD-OBSIDIAN-001 — per-instance colour on the entrance pair.
2. WORLD-WATER-001 — small variations in the water surface normals.
3. WORLD-BASIN-001 — directional shading in existing vertex colours.

## Next direction

Stop at three moves. Keep the Landscape Gate open. Check the upper sky boundary and observe whether visitors identify the doorway before considering more changes. Keep observations tied to individual builds.

## Founder decision

After independent review, decide whether to retain the exterior changes as a set. No merge or further window is authorized.
