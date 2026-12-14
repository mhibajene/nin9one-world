import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { MathUtils as math } from "three";
import { hallStop as nearLimit } from "@/data/citadelHall";
import { twoFingerGesture, type Point } from "./twoFingerGesture";

const farLimit = 112;

export function CitadelTraversal({
  enabled, canDrift, reduced, onMove, onNear, onInside, centreRef, onOffAxis,
}: {
  enabled: boolean;
  canDrift: boolean;
  reduced: boolean;
  onMove: () => void;
  onInside: (inside: boolean) => void;
  onNear: (near: boolean) => void;
  centreRef: RefObject<(() => void) | null>;
  onOffAxis: (offAxis: boolean) => void;
}) {
  const canvas = useThree(s => s.gl.domElement);
  const path = useRef({
    z: farLimit, target: farLimit, intro: 0, drifting: true,
    yaw: 0, pitch: 0, near: false, inside: false, offAxis: false,
  });
  const moving = useRef(new Set<string>());

  useEffect(() => {
    if (!enabled) return;
    const p = path.current;
    const keys = moving.current;
    const touches = new Map<number, Point>();
    let pair: ReturnType<typeof twoFingerGesture> | undefined;
    let multi = false;
    const start = () => {
      p.drifting = false;
      onMove();
    };
    const advance = (distance: number) => {
      p.target = math.clamp(p.target - distance, nearLimit, farLimit);
    };
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      start();
      const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 700 : 1);
      advance(math.clamp(-pixels * 0.035, -9, 9));
    }
    function down(e: PointerEvent) {
      if (e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      if (!touches.size) multi = false;
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (touches.size === 2) {
        multi = true;
        const [a, b] = touches.values();
        pair = twoFingerGesture(a, b, p.pitch, p.target);
        start();
      }
    }
    function drag(e: PointerEvent) {
      const previous = touches.get(e.pointerId);
      if (!previous) return;
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (multi) {
        // Ignore trailing movement after one finger lifts.
        if (!pair || touches.size !== 2) return;
        const [a, b] = touches.values();
        const change = pair(a, b);
        if (change?.pitch !== undefined) p.pitch = math.clamp(change.pitch, -0.32, 1.12);
        if (change?.target !== undefined) p.target = math.clamp(change.target, nearLimit, farLimit);
        return;
      }
      start();
      p.yaw = math.clamp(p.yaw + (e.clientX-previous[0])*0.003, -1, 1);
      const dy = e.clientY-previous[1];
      if (e.pointerType === "touch") advance(-dy*0.10);
      else p.pitch = math.clamp(p.pitch + dy*0.002, -0.32, 1.12);
    }
    const up = (e: PointerEvent) => {
      if (touches.delete(e.pointerId)) pair = undefined;
    };
    const suppressMultiClick = (e: MouseEvent) => {
      if (multi) e.stopPropagation();
    };
    function centre() {
      p.pitch = 0;
      p.yaw = 0;
      pair = undefined;
    }
    centreRef.current = centre;
    function key(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || !["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","PageUp","PageDown","Home"].includes(e.key)) return;
      e.preventDefault();
      start();
      if (e.key === "Home") {
        centre();
        return;
      }
      if (e.key === "PageUp" || e.key === "PageDown") {
        p.pitch = math.clamp(p.pitch + (e.key === "PageUp" ? 0.12 : -0.12), -0.32, 1.12);
        return;
      }
      keys.add(e.key);
      if (!e.repeat) {
        if (e.key === "ArrowUp") advance(5);
        if (e.key === "ArrowDown") advance(-5);
        if (e.key === "ArrowLeft") p.yaw = Math.min(1,p.yaw+0.08);
        if (e.key === "ArrowRight") p.yaw = Math.max(-1,p.yaw-0.08);
      }
    }
    const release = (e: KeyboardEvent) => keys.delete(e.key);
    const clear = () => { keys.clear(); touches.clear(); };
    canvas.style.touchAction = "none";
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", drag);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("click", suppressMultiClick, true);
    canvas.addEventListener("lostpointercapture", up);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      centreRef.current = null;
      canvas.style.touchAction = "";
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", drag);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("click", suppressMultiClick, true);
      canvas.removeEventListener("lostpointercapture", up);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", clear);
    };
  }, [canvas, enabled, onMove, centreRef]);

  useFrame(({ camera, size }, delta) => {
    const p = path.current;
    const dt = Math.min(delta, 0.08);
    if (p.drifting && reduced && p.intro === 0) p.z = p.target = 92;
    if (!enabled || !canDrift || reduced) p.drifting = false;
    if (p.drifting) {
      p.intro += dt;
      p.z = p.target = farLimit - 20 * math.smoothstep(p.intro, 0, 10);
      if (p.intro >= 10) p.drifting = false;
    }
    if (enabled) {
      const held = (key: string) => Number(moving.current.has("Arrow"+key));
      p.target = math.clamp(p.target + (held("Down")-held("Up"))*dt*19, nearLimit, farLimit);
      p.yaw = math.clamp(p.yaw + (held("Left")-held("Right"))*dt, -1, 1);
      // Keep a burst of wheel events from skipping the entire passage.
      const next = math.damp(p.z, p.target, 7, dt);
      const step = dt * (p.z < 16 ? 17 : 45);
      p.z = reduced ? p.target : math.clamp(next, p.z - step, p.z + step);
    }
    // Preserve the distant portrait composition, converging on one physical path.
    const distant = math.smoothstep(p.z, 14, 92);
    const portrait = size.height > size.width;
    const interior = math.smoothstep(-p.z, 6, 24);
    const portraitOffset = distant * math.lerp(58, 46, math.smoothstep(p.z, 92, 112)) + 4 * interior;
    const z = p.z + (portrait ? portraitOffset : 0);
    const y = math.lerp(1.85, portrait ? 1.1 : 0.85, distant);
    const x = 1.8 * Math.sin(p.intro * 0.15) * distant;
    camera.position.set(x, y, z);
    const elevation = math.lerp(
      0.07 + 0.21 * interior + 0.045 * math.smoothstep(-p.z, 24, -nearLimit),
      Math.atan2(28 - y, z + 18),
      math.smoothstep(z, 14, 77),
    );
    const turn = math.lerp(0.62, 0.16, distant);
    camera.rotation.set(
      Math.min(elevation + p.pitch, 1.48),
      Math.atan2(x, Math.max(1, z + 18)) + p.yaw * turn,
      0,
      "YXZ",
    );
    // Keep the control out of the default composition and ignore tiny swipes.
    const offAxis = Math.abs(p.pitch) > 0.04 || Math.abs(p.yaw * turn) > 0.04;
    if (p.offAxis !== offAxis) {
      p.offAxis = offAxis;
      onOffAxis(offAxis);
    }
    if (p.inside !== (z < 3)) {
      p.inside = z < 3;
      onInside(p.inside);
    }
    if (p.near !== (z < 15)) {
      p.near = z < 15;
      onNear(p.near);
    }
  }, -1);
  return null;
}
