# Window 012 — The Expanse

Class B draft, 14 December 2026. Hegel reviewed `27cdb6f`. Founder acceptance remains pending.

## What changed

Six staggered rock shelves frame the Citadel. Lower sections of the banks give brief views of distant forms before the near rock hides them again. Warm haze separates the layers across Black Water. The causeway remains the only route. The third exterior reference informed proportions. The silhouettes have no assigned identities, interactions or canon.

## What I learned

The original distant silhouettes sat mostly behind the opaque backdrop. Bringing selected shapes forward and aligning gaps made them visible from the far landscape view. The first cliff layout enclosed the Citadel too tightly. Staggering the rock opened sightlines. A narrow right spire still looked suspended in portrait after tapering the shelf ends. Moving the overlapping cliff back and reducing near-bank haze made the ridge beneath it visible.

## Current experience

The side openings are easiest to see in landscape. In portrait the outer fragments can fall outside the frame and the cliff edges carry more of the impression of scale. The sun and entrance emblem still lead the eye. The distant doorway remains subtle. Whether the side forms invite curiosity or imply a false route needs visitor evidence.

## Repository and evidence

Started from [PR #61](https://github.com/mhibajene/nin9one-world/pull/61) at `771f20c`. Its documentation update advanced the base to `3b562b8` before review. Branch `codex/citadel-012-expanse`. Final runtime `25350ba`, production build `ydVyFLZucebkZoRsm5dz8`. No changes to traversal, discovery controls, Hall, water shader, assets or dependencies.

- Codex ran TypeScript checks for all three moves and a local production build. Development checks at `055bdf1` and during the second move informed the gap placement. Production studies at `39b14fe`, `294520a` and `df8a525` exposed the portrait issue. The final contrast adjustment is `25350ba`.
- The geometry check found finite positions and colours and valid indices for 7,630 new cliff triangles in one mesh and 5,120 bank triangles. At `df8a525`, rays from (0, 1, z) through those meshes toward (0, 3, 1) were clear at z = 112, 92, 62, 33 and 15. Both peripheral signal positions were clear at 112 and 92, and occluded at 33 and 15. This tests rock occlusion only. The final change affected shading only.
- At `25350ba`, Codex inspected the far stop at 390 × 844 and 960 × 540 on the local production route `http://127.0.0.1:3152/citadel`. The right ridge met the spire in portrait. Two Page Up presses in landscape showed no hard sky boundary. Keyboard travel entered the Hall and returned to exterior discovery. No console errors observed.
- Some development browser actions were slow. Sustained performance, physical phone controls, reduced motion and unaided discovery remain unverified. No participant evidence or hosted validation claimed.

## Autonomous moves used

1. WORLD-EXPANSE-001 — geological scale at `055bdf1`.
2. WORLD-EXPANSE-002 — peripheral sightlines at `00298b1`.
3. WORLD-EXPANSE-003 — atmospheric separation at `39b14fe`, including portrait corrections through `25350ba`.

## Independent review

Hegel, independent World Steward, reviewed [PR #62](https://github.com/mhibajene/nin9one-world/pull/62) at `27cdb6f`. The Founder relayed this verdict for that revision.

> NO OBJECTION — continue autonomous execution.

Hegel identified three exterior moves, with no imported assets, new lore or changes to the Hall or entry route. He flagged the increased visibility of the distant forms, requested a [separate opening disposition](FOUNDER_DISPOSITION_CITADEL_012.md) and recommended reviewing each draft before stacking another.

Codex checked the history of #59 through #63. Each opening entry in `WORLD_STATUS.md` preceded its first runtime commit. The separate dispositions for #59 through #62 followed implementation. The #63 disposition was already present at `a92b9f8` before runtime `3406bbe`. Hegel’s recommendation about the five dependent drafts remains relevant.

## Next direction

Stop at three moves. During the [integrated rehearsal](FOUNDER_DISPOSITION_CITADEL_INTEGRATED_EXPERIENCE.md), compare the far view and the approach on a physical phone in portrait and landscape. Record the build, phone, browser and orientation. Note where attention goes first, whether either side opening appears reachable, and when the doorway becomes recognizable. Keep the Founder’s assessment separate from uninvolved visitor observations. The Landscape Gate remains open.

## Founder decision

Decide whether to retain the current visibility of the distant forms after the phone check. No additional route, window or merge is authorized.
