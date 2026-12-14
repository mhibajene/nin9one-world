# WORLD-SKY-001 — Upper sky boundary

Class B draft, 14 December 2026. Independent challenge pending.

## What changed

The exterior backdrop fades into the scene background before its top, sides or the camera’s far clipping plane become visible. The shader blends after tone mapping so the edge matches the unlit background. The camera, tilt limits, terrain geometry, Hall and canon are unchanged.

## What I learned

The [earlier rehearsal](../validation/CITADEL_REHEARSAL_12dc07b.md) showed a straight line near row 78. Projecting the backdrop’s top midpoint at world height 353 and depth −235 through the far landscape camera predicts that same row after two Page Up presses. Increasing the plane height alone would still leave a finite clipping distance.

## Current experience

The sky darkens gradually above the spires. At maximum upward tilt the view is almost entirely dark. Home returns to the centred exterior. The original sharp boundary was absent in the tested views.

## Repository and evidence

Base `10a865b` on [PR #60](https://github.com/mhibajene/nin9one-world/pull/60). Runtime `439fb50` on `codex/citadel-upper-sky`. Production build `aghHyOuRMZwZTKpDPRPQp`. TypeScript and production build passed. Codex checked the local production route `http://127.0.0.1:3151/citadel` in the desktop in-app browser.

- At 960 × 540, use Home, retreat to the far stop and press Page Up twice. The hard edge near row 78 was gone.
- At 390 × 844, the same tilt showed no sharp line near the projected row 193.
- Checked maximum tilt in portrait and landscape, a rightward look while lowering the view, and Home at rest. No console errors observed.

These are desktop viewport checks. Physical phone, performance and participant evidence remain outstanding. The Landscape Gate remains open.

## Autonomous moves used

One separately authorized correction. No additional 010 or 011 moves.

## Next direction

Hold for review. Keep the correction with the integrated candidate when preparing a new rehearsal. The earlier rehearsal remains evidence for its own revision.

## Founder decision

After independent review, decide whether to retain this correction. No merge is authorized.
