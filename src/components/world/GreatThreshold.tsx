import { useMemo } from "react";
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute } from "three";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";

const stone = palette.obsidianMatter;

// Half span, crown height, projection and finish. The first arch frames the
// walkable opening. The wide face above it carries the existing solar mark.
type Course = [number, number, number, string];
const courses: Course[] = [
  [1.91, 8.4, 3.9, stone.base],
  [1.95, 8.5, 4.7, stone.edge],
  [2.08, 8.8, 4.86, "#493323"],
  [2.22, 9.1, 4.56, stone.mid],
  [3.45, 16.6, 4.5, stone.edge],
  [3.55, 16.8, 5.3, "#382a23"],
  [3.9, 17.4, 5.8, stone.upper],
  [4.16, 18.1, 6.8, "#523a28"],
  [4.65, 18.7, 6.5, stone.mid],
  [4.96, 19.1, 7.7, "#392a22"],
  [5.3, 19.6, 8.1, stone.edge],
  [5.8, 20.4, 9.4, "#49342a"],
  [6.4, 21.3, 8.9, stone.upper],
  [7.4, 22.5, 4, stone.mid],
  [8.4, 23, -1, stone.base],
];

// Sweep a stepped section around two pointed curves in one draw call.
// The feet spread toward the water, the crown leans back into the tower.
function portalGeometry() {
  const positions: number[] = [];
  const colours: number[] = [];
  const indices: number[] = [];
  const steps = 48;
  for (const side of [-1, 1]) {
    courses.forEach(([width, height, depth, finish], row) => {
      const colour = new Color(finish);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const flare = Math.max(0, width - 3) * (1 - t) ** 4;
        const x = width * (1 - t ** 4) + flare * 0.44;
        const z = depth + flare * 0.32 - Math.max(0, depth - 5) * t * 0.65;
        const n = positions.length / 3;
        positions.push(side * x, t * height, z);
        colours.push(colour.r, colour.g, colour.b);
        if (row && i) {
          const back = n - steps - 1;
          indices.push(back - 1, n - 1, n, back - 1, n, back);
        }
      }
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function GreatThreshold() {
  const geometry = useMemo(portalGeometry, []);
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial vertexColors side={DoubleSide} />
    </mesh>
  );
}
