import { facadeStone } from "./facadeStone";
import { useMemo } from "react";
import { BufferGeometry, Color, Float32BufferAttribute, DoubleSide } from "three";

// Broad faces with narrow shadow cuts. The rear edge closes each slab
// so a visitor looking up under a projecting ledge sees continuous stone.
const folds = [
  [-1,-1], [-1,.75], [-.9,.94], [-.76,.94], [-.72,.64],
  [-.55,.64], [-.51,1], [.82,1], [1,.78], [1,-1], [-1,-1],
];

const levels = [
  // Height fraction, width scale, finish
  [0, 1, "#282022"], [.05, 1, "#40332e"], [.054, .93, "#1c1719"],
  [.78, .93, "#252126"], [.783, .93, "#513928"], [.79, .79, "#110f12"],
  [.985, .79, "#302a28"], [1, .71, "#53412e"],
] as const;

type Pier = [offset: number, depth: number, radius: number, foot: number, top: number];

// Follow the tower's handedness. The nearer left shoulder carries more
// weight, while the right rises in narrower, staggered sections.
const left: Pier[] = [
  [4.04, 6.34, .65, 0, 22.8], [6.14, 7.08, 1.58, 0, 18.6],
  [8.85, 5.65, 1.24, 0, 15], [9.67, 8.04, 1.42, 0, 7.6],
  [10.97, 4.18, .72, 0, 5.4], [2.36, 3.27, 1.26, 19, 26.1],
  [.65, 3.15, .69, 19, 29.5],
];

const right: Pier[] = [
  [3.89, 6.12, .52, 0, 27.2], [4.91, 5.38, .46, 0, 23.4],
  [5.85, 6.68, .56, 0, 24.8], [7.11, 4.53, .85, 0, 19.8],
  [8.43, 5.2, .54, 0, 17.3], [9.75, 4.1, .92, 0, 11.9],
  [10.95, 5.27, .48, 0, 8.2], [2.55, 3.25, .9, 19, 28.6],
  [.85, 3.2, .86, 19, 31],
];

function buildPiers() {
  const positions: number[] = [];
  const colours: number[] = [];
  const indices: number[] = [];
  for (const [side, piers] of [[-1, left], [1, right]] as const) {
    for (const [x, z, radius, foot, tip] of piers) {
      const start = positions.length / 3;
      levels.forEach(([t, scale, finish], row) => {
        folds.forEach(([u, v], column) => {
          const n = positions.length / 3;
          const y = foot + t * (tip - foot);
          const depth = z - .36 * t;
          positions.push(side * (x + u * scale * radius), y, depth + v * scale * radius);
          const colour = new Color(finish).multiplyScalar(v < .7 ? .15 : column === 2 ? 1.35 : .78);
          colours.push(colour.r, colour.g, colour.b);
          if (row && column) {
            const prev = n - folds.length;
            indices.push(prev - 1, n - 1, n, prev - 1, n, prev);
          }
        });
      });
      // Cap each end with a strip from the folded face to the back.
      for (const row of [0, levels.length - 1]) {
        const front = start + row * folds.length;
        const back = positions.length / 3;
        for (let i = 1; i <= folds.length - 2; i++) {
          const j = (front + i) * 3;
          positions.push(positions[j], positions[j+1], positions[front*3+2]);
          colours.push(.009, .007, .006);
          if (i > 1) {
            const n = back + i - 1;
            indices.push(front+i-1, front+i, n, front+i-1, n, n-1);
          }
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  return geometry;
}

const pierVertex = `
  varying vec3 p, tint;
  void main() {
    p = position;
    tint = color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;

const pierFragment = `
  ${facadeStone}
  varying vec3 p, tint;
  void main() {
    vec3 finish = obsidian(p, tint);
    float haze = smoothstep(40.,155.,distance(cameraPosition,p));
    gl_FragColor = vec4(mix(finish,vec3(.002),.85*haze),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function FacadePiers() {
  const geometry = useMemo(buildPiers, []);
  return (
    <mesh geometry={geometry}>
      <shaderMaterial vertexColors side={DoubleSide} vertexShader={pierVertex} fragmentShader={pierFragment} />
    </mesh>
  );
}
