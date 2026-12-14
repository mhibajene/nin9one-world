export type Point = readonly [number, number];

function separation(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

// Measure from both starting contacts. A parallel drag must not push the
// visitor along the route as the browser delivers each finger separately.
export function twoFingerGesture(a: Point, b: Point, pitch: number, target: number) {
  const initialSpan = separation(a, b);
  let samples = 0;
  let mode: "tilt" | "pinch" | undefined;
  return (first: Point, second: Point) => {
    const span = separation(first, second) - initialSpan;
    const vertical = (first[1] - a[1] + second[1] - b[1]) / 2;
    if (!mode) {
      samples++;
      const travel = Math.max(Math.abs(vertical), Math.abs(span));
      // Allow the second contact to catch up, or pinch against a fixed finger.
      const stationary = (first[0] === a[0] && first[1] === a[1]) ||
        (second[0] === b[0] && second[1] === b[1]);
      if (travel < 6 || (stationary && (samples === 1 || travel < 28))) return;
      mode = Math.abs(vertical) > Math.abs(span) ? "tilt" : "pinch";
    }
    return mode === "tilt"
      ? { pitch: pitch + vertical * 0.004 }
      : { target: target - span * 0.14 };
  };
}
