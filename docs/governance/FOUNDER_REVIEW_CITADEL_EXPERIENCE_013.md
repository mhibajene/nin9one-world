# Window 013 — Look and Return

14 December 2026 · Class B · [Opening decision](FOUNDER_DISPOSITION_CITADEL_013.md)

## What changed

Two fingers moving vertically together tilt the view outside and inside the Hall. Pinching still changes distance. One finger moves along the route or turns the view. Recentre and Home restore the forward view without resetting travel. Reduced motion skips the opening drift, stops an ongoing introduction in place and pauses particle drift and star animation.

## What I learned

At full tilt the doorway leaves the frame entirely. The faint ribbon of light remains visible, but it gives little indication of the way back. A temporary control makes looking up reversible without permanently covering the landscape. Touch input also arrives one finger at a time, so the gesture handler measures both contacts from their starting positions and locks the gesture once it can distinguish tilt from pinch.

## Current experience

Try looking straight up over Black Water, then use Recentre. The reflection and doorway return to the middle and the control disappears. Repeat after turning sideways at the Hall stop. The arches line up again. Retreat to recover the three exterior discovery controls. Sound remains opt-in.

## Repository state and evidence

All three moves complete on `codex/citadel-013-look-and-return` from main `b5ab247`. No active ticket. Runtime `4090156`, local production build `m7ou6xWCeXgLwQqkLehmz`. No changes to canon, assets, dependencies, rooms or route geometry. Landscape Gate open.

Codex checks on 14 December 2026

- Typecheck, production build, whitespace check and all three gesture tests passed.
- In the desktop browser at 960 × 540 I entered from the landing page, tilted to maximum with Page Up, clicked Recentre, advanced into the Hall, turned right, recentred and retreated. I saw the lit arches realign. At 390 × 844 the Citadel and reflection were centred after retreat and all three discovery controls returned. No console errors appeared. I also checked exterior tilt and Recentre at portrait size in development.
- A temporary simulation exercised traversal with mocked pointer events and frame updates at both sizes with reduced motion on and off. It covered cancellation, trailing movement, unchanged distance on recentring, forward and reverse travel, and switching to reduced motion during the introduction.
- Physical multitouch, OS-level reduced motion and uninvolved visitors remain unverified. The portrait view kept the Citadel dominant in my check. Whether distant forms suggest a second route on a phone remains open.

Reproduce the gesture tests from the repository root with installed dependencies.

```sh
out=$(mktemp -d)
node_modules/.bin/tsc --ignoreConfig --types node --target ES2020 --module commonjs --skipLibCheck --outDir "$out" tests/citadelGestures.test.ts && node --test "$out"/tests/*.test.js
```

## Autonomous moves used

1. WORLD-TOUCH-001 · `d3e5e42` · Two-finger tilt and gesture tests.
2. WORLD-ORIENTATION-001 · `f896d3e` · Contextual Recentre control.
3. WORLD-MOTION-001 · `4090156` · Opening and ambient motion preferences.

## Next autonomous direction

On a physical phone, try a slow two-finger tilt, then a pinch, and return to the doorway. Check for unintended travel and observe which destination draws attention first. Keep the [integrated experience plan](FOUNDER_DISPOSITION_CITADEL_INTEGRATED_EXPERIENCE.md) bounded to the existing route.

## Independent review

On 14 December 2026 the Founder relayed Hegel’s verdict on [#64 at `af046d3`](https://github.com/mhibajene/nin9one-world/pull/64/commits/af046d34e334bad84b4fcb41dd30e8fba0da4033) — **NO OBJECTION — continue autonomous execution.**

Hegel found that gesture locking addressed the tilt and pinch ambiguity raised in 009. Recentre appears only off axis and reduced motion stops particle drift. Hegel asked the Founder to confirm the scope Codex selected and to check slow tilt, pinch and Recentre on a physical phone. Check that tilting and recentring preserve distance and that pinching changes it deliberately. No phone result has been supplied.

## Founder decision

On 14 December 2026 the Founder [accepted all three moves](FOUNDER_DISPOSITION_CITADEL_013.md#founder-acceptance) and authorized merging #64. The Founder will test on a physical phone separately. The Landscape Gate remains open.
