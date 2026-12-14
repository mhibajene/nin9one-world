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

type Pier = [offset: number, depth: number, radius: number, foot: number, top: number,
  joint?: [offset: number, depth: number]];

// Use the same folded cross-section for the braces. Concentrate the
// bend near the foot and let the shoulder disappear into its host pier.
const braceLevels = [
  [0, 1.28, "#29201d"], [.06, 1.2, "#443530"], [.065, 1.08, "#171419"],
  [.18, .92, "#302626"], [.36, .72, "#3d3129"], [.57, .62, "#231e20"],
  [.83, .52, "#372b23"], [.84, .54, "#775338"], [1, .4, "#201919"],
] as const;

// Follow the tower's handedness. The nearer left shoulder carries more
// weight, while the right rises in narrower, staggered sections.
const left: Pier[] = [
  [8.44, 11.55, 1.03, 0, 16.8, [4.08, 6.18]],
  [4.04, 6.34, .65, 0, 22.8], [6.14, 7.08, 1.58, 0, 18.6],
  [8.85, 5.65, 1.24, 0, 15], [9.67, 8.04, 1.42, 0, 7.6],
  [10.97, 4.18, .72, 0, 5.4], [2.36, 3.27, 1.26, 19, 26.1],
  [.65, 3.15, .69, 19, 29.5],
];

const right: Pier[] = [
  [9.81, 9.57, .56, 0, 20.3, [5.84, 6.57]],
  [6.75, 10.35, .46, 0, 11.4, [3.92, 6.1]],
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
    for (const [x, z, radius, foot, tip, joint] of piers) {
      const start = positions.length / 3;
      const profile = joint ? braceLevels : levels;
      profile.forEach(([t, scale, finish], row) => {
        const bend = 1 - (1 - t) ** 2;
        const centre = joint ? x + (joint[0] - x) * bend : x;
        const depth = joint ? z + (joint[1] - z) * t : z - .36 * t;
        folds.forEach(([u, v], column) => {
          const n = positions.length / 3;
          const y = foot + t * (tip - foot);
          positions.push(side * (centre + u * scale * radius), y, depth + v * scale * radius);
          const colour = new Color(finish).multiplyScalar(v < .7 ? .15 : column === 2 ? 1.35 : .78);
          colours.push(colour.r, colour.g, colour.b);
          if (row && column) {
            const prev = n - folds.length;
            indices.push(prev - 1, n - 1, n, prev - 1, n, prev);
          }
        });
      });
      // Cap each end with a strip from the folded face to the back.
      for (const row of [0, profile.length - 1]) {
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
    // Only the outer stone receives this grazing light. Let the left
    // shoulder catch it low and the narrow right ribs catch it higher up.
    float outer = smoothstep(3.35,4.5,abs(p.x));
    float band = p.x < 0. ? p.y + .78*p.x : p.y - 1.85*p.x;
    float exposure = exp(-.045*band*band);
    float recess = smoothstep(4.5,7.8,p.z);
    vec3 n = normalize(cross(dFdx(p),dFdy(p)));
    float bevel = smoothstep(.12,.45,abs(n.x))*(1.-smoothstep(.74,.98,abs(n.x)));
    float light = exposure * (.28 + .72*recess);
    vec3 finish = obsidian(p, tint);
    finish *= mix(1., .47 + .41*recess + .81*light, outer);
    float grain = mineralNoise(p.xy*vec2(3.,5.));
    finish += vec3(.115,.054,.016)*outer*light*(.045+bevel)*(.3+.7*grain);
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
