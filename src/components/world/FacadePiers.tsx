import { facadeStone } from "./facadeStone";
import { useMemo } from "react";
import { BufferGeometry, Color, Float32BufferAttribute, DoubleSide } from "three";

// A folded face with a recessed channel and chamfered edges. Each pier
// projects from a different depth, tying the flared arch into the tower.
const folds = [
  [-1, -1], [-1, .36], [-.76, .86], [-.62, .86], [-.55, .62],
  [-.36, .62], [-.28, .9], [0, 1], [.28, .9], [.36, .62],
  [.55, .62], [.62, .86], [.76, .86], [1, .36], [1, -1],
];

const levels = [
  // Fraction of height, section width, finish
  [0, 1.28, "#211c1b"], [.12, 1, "#423128"], [.124, 1, "#bd7c39"],
  [.13, .87, "#191419"], [.53, .75, "#2c2423"], [.535, .89, "#845731"],
  [.55, .89, "#201918"], [.555, .7, "#130f12"], [.72, .6, "#392c26"],
  [.724, .64, "#a77540"], [.73, .47, "#1f191a"], [.84, .33, "#473529"],
  [1, 0, "#c28c53"],
] as const;

const piers = [
  // Centre, foot depth, width radius, foot height, tip height
  [6.4, 9, 1.09, 0, 24], [7.75, 7.6, .62, 0, 19],
  [8.95, 5, 1.25, 0, 21.6], [10.3, 3.9, .54, 0, 15],
  [5.16, 8.1, .43, 9, 23], [4.08, 7.3, .68, 14, 27],
  [2.98, 6.1, .38, 15.9, 25], [1.8, 5.7, .63, 17.9, 28.6],
  [.82, 5.4, .37, 19, 31],
];

function buildPiers() {
  const positions: number[] = [];
  const colours: number[] = [];
  const indices: number[] = [];
  for (const side of [-1, 1]) {
    for (const [x, z, radius, foot, tip] of piers) {
      levels.forEach(([t, scale, finish], row) => {
        folds.forEach(([u, v], column) => {
          const n = positions.length / 3;
          const y = foot + t * (tip - foot);
          const depth = z - t * (z - 2.8);
          positions.push(side * (x + u * scale * radius), y, depth + v * scale * radius);
          const colour = new Color(finish).multiplyScalar(v < .7 ? .15 : column === 7 ? 1.9 : .78);
          colours.push(colour.r, colour.g, colour.b);
          if (row && column) {
            const prev = n - folds.length;
            indices.push(prev - 1, n - 1, n, prev - 1, n, prev);
          }
        });
      });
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
