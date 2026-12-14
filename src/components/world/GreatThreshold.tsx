import { facadeStone } from "./facadeStone";
import { SolarRelief } from "./SolarRelief";
import { FacadePiers } from "./FacadePiers";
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
  [3.28, 21.8, 4.56, "#201b1b"],
  [3.4, 21.8, 5.32, "#493429"],
  [3.78, 21.8, 5.32, stone.upper],
  [3.86, 21.8, 4.22, stone.mid],
  [4.15, 21.8, 4.22, stone.upper],
  [4.25, 21.8, 5.8, "#3d3029"],
  [5.35, 21.8, 5.8, stone.edge],
  [5.48, 21.8, 4.3, stone.upper],
  [6.8, 21.8, 4.3, stone.mid],
  [7.6, 21.8, 2, stone.mid],
  [8.4, 21.8, -1, stone.base],
];

// Sample both halves from the sill to the centre. A circular crown
// joins the straight jambs tangentially. The flat backing continues above it.
function portalGeometry(section: Course[], facade = false) {
  const positions: number[] = [];
  const colours: number[] = [];
  const profile: number[] = [];
  const indices: number[] = [];
  const steps = 48;
  for (const side of [-1, 1]) {
    section.forEach(([width, height, depth, finish], row) => {
      const colour = new Color(finish);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const flat = facade && row >= 4;
        const angle = Math.max(0, t * 2 - 1) * Math.PI / 2;
        const leg = Math.min(1, t * 2);
        const x = flat ? width * (1 - Math.max(0, 2 * t - 1)) : width * Math.cos(angle);
        const y = flat
          ? height * leg
          : (height - width) * leg + width * Math.sin(angle);
        const n = positions.length / 3;
        positions.push(side * x, y, depth);
        profile.push(row, t);
        colours.push(colour.r, colour.g, colour.b);
        // Only the central panel spans the top. Sweeping the side
        // channels across it would overlap coplanar strips at full tilt.
        if (flat && row > 4 && t > .5) continue;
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
  geometry.setAttribute("uv", new Float32BufferAttribute(profile, 2));
  geometry.setIndex(indices);
  return geometry;
}

// Profile coordinates keep inlays attached around the crown. Filter the
// fine cutting at distance so it resolves only as the visitor advances.
const vertex = `
  varying vec3 stone, point;
  varying float course;
  void main() {
    stone = color;
    point = position;
    course = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

const fragment = `
  ${facadeStone}
  varying vec3 stone, point;
  varying float course;
  float line(float d, float width) {
    float aa = max(fwidth(d)*.5, .0001);
    return (1. - smoothstep(width - aa, width + aa, abs(d))) * min(1., width/aa);
  }
  void main() {
    float x = course;
    float y = point.y;
    float r = length(point.xy - vec2(0.,11.716));
    float grain = fract(sin(dot(floor(point.xy*105.), vec2(17.3,91.7))) * 4721.91);
    float light = .44 + 1.7*exp(-y*.32) + 1.2*exp(-abs(r-2.)*.9);
    vec3 base = obsidian(point, stone * light);
    // Cut fine channels in the same plane as the solar relief. Stop the
    // engraving at the rim so the doorway stays open and dark.
    float u = abs(point.x);
    float nearDetail = 1.-smoothstep(22.,61.,distance(cameraPosition,point));
    float rim = length(vec2(u,max(0.,y-6.88)));
    float arch = line(x-1.85,.07) + .28*line(x-2.6,.04);
    float warm = arch*(.43+.34*grain) + .032*exp(-2.*abs(rim-2.06));
    float panel = smoothstep(2.2,2.26,rim)*(1.-smoothstep(3.15,3.25,u));
    float rails = line(u-2.93,.014)+.42*line(u-3.02,.009);
    float above = smoothstep(13.8,16.,y);
    float spine = line(u-.095,.014)+.33*line(u-.29,.009);
    float facet = abs(y-11.716) + u;
    float incisions = line(facet-3.0,.016)+line(facet-3.14,.009);
    float bevel = line(r-2.06,.012) + .5*line(r-2.14,.009);
    warm += panel*(.22*rails + above*.19*spine + nearDetail*(.11*bevel+.085*incisions));
    // Recessed pinholes trace the semicircle without continuing down the jambs.
    float angle = atan(u,y-6.88);
    float pins = line(rim-2.14,.032) * line(sin(32.*angle),.37) * step(6.89,y);
    warm += nearDetail*pins*.65;
    vec3 gold = vec3(1.,.47,.105);
    gl_FragColor = vec4(mix(base + gold*warm, vec3(.002), smoothstep(45.,155.,distance(cameraPosition,point))*.77),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function GreatThreshold() {
  const geometry = useMemo(() => portalGeometry(courses, true), []);
  return (
    <mesh geometry={geometry}>
      <shaderMaterial vertexColors side={DoubleSide} vertexShader={vertex} fragmentShader={fragment} />
      <FacadePiers />
      <SolarRelief />
    </mesh>
  );
}

// Contract the vault in successive bays. Keep a low glint at the foot of
// each rib so the route remains legible while the Hall is still concealed.
const passage: Course[] = [[1.91, 8.4, 3.9, stone.base]];
for (let i = 0; i < 7; i++) {
  const z = 3.5 - i * 1.9;
  const h = 8 - i * 0.54;
  passage.push(
    [1.98, h, z, stone.upper],
    [1.85, h - 0.22, z - 0.12, stone.edge],
    [1.82, h - 0.28, z - 0.16, i === 0 ? "#82512c" : "#392416"],
    [1.82, h - 0.28, z - 0.22, stone.mid],
    [1.98, h, z - 0.32, stone.base],
  );
}

export function PassageVault() {
  const geometry = useMemo(() => portalGeometry(passage), []);
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial vertexColors side={DoubleSide} />
    </mesh>
  );
}
