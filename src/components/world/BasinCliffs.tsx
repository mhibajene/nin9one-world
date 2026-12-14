import { useMemo } from "react";
import { Color } from "three";
import { BasinRockMaterial } from "./BasinRockMaterial";

// World-space outcrops. Overlapping shelves break up the skyline at different
// depths without moving the silhouettes with the camera.
const shelves = [
  // centre x, depth, width, height, seed
  [-106, -157, 79, 123, 17],
  [119, -165, 105, 152, 41],
  [-177, -61, 118, 144, 7],
  [86, -66, 53, 95, 23],
  [-46, 7, 21, 64, 53],
  [112, 18, 76, 102, 11],
] as const;

function buildCliffs() {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const levels = [0, .09, .22, .48, .71, .9, .98, 1];
  const shadow = new Color("#100e15");
  const sun = new Color("#865532");
  const sample = (i: number) => {
    const n = Math.sin(i * 78.233) * 43758.5453;
    return n - Math.floor(n);
  };

  for (const [cx, z, width, height, seed] of shelves) {
    const side = Math.sign(cx);
    const count = Math.ceil(width * 1.2);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const u = seed + i;
      const terrace = Math.floor(t * 9);
      const fold = Math.sin(u * .32) + .45 * Math.cos(u * .97);
      // Return both exposed ends below the waterline, even in oblique views.
      const taper = Math.min(1, i / 5, (count - i) / 5);
      const crest = taper * height * (.77 + .09 * Math.sin(u * .11)
        + .17 * sample(terrace + seed) + .035 * sample(u))
        * Math.min(1, .35 + t * 4, .3 + (1 - t) * 5);
      const start = positions.length / 3;
      for (const [j,h] of levels.entries()) {
        const chip = sample(j * 79 + u) - .5;
        const ledge = (1 - h) ** 8;
        const x = cx + side * ((t - .5) * width + 4 * h + chip * .65 - 5 * ledge);
        const depth = z + fold * 3 + 10 * ledge + chip * 1.5 - h * 6;
        positions.push(x, -1 + h * crest, depth);
        const facet = Math.max(0, Math.cos(u * .32) + .5 * Math.cos(u * .97));
        const glint = facet ** 3 * (.22 + sample(u) * .78) * (.6 + chip);
        const colour = shadow.clone().multiplyScalar(.7 + .6 * sample(u))
          .lerp(sun, .24 * glint * (1 - t) * (1 - .6 * h));
        colors.push(colour.r, colour.g, colour.b);
        if (i && j) {
          const a = start + j, b = a - levels.length;
          indices.push(b - 1, a - 1, a, b - 1, a, b);
        }
      }
    }
  }
  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    indices: new Uint16Array(indices),
  };
}

export function BasinCliffs() {
  const cliffs = useMemo(buildCliffs, []);
  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[cliffs.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[cliffs.colors, 3]} />
        <bufferAttribute attach="index" args={[cliffs.indices, 1]} />
      </bufferGeometry>
      <BasinRockMaterial />
    </mesh>
  );
}
