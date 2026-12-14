import { useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { basinNoise } from "./BasinRockMaterial";

// A single indexed surface. Each slab has its own local coordinates for
// bevels and seams, with a shared world-space reflection across the joints.
function buildPaving() {
  const vertices: number[] = [];
  const edges: number[] = [];
  const indices: number[] = [];
  const seed = (i: number) => .5 + .5 * Math.sin(i * 71.73 + 1.3);
  function slab(left: number, right: number, start: number, end: number, y: number) {
    const n = vertices.length / 3;
    for (const z of [start, end]) {
      for (const x of [left, right]) {
        vertices.push(x, y, z);
        edges.push(x-left, right-x, z-start, end-z);
      }
    }
    indices.push(n,n+2,n+1, n+1,n+2,n+3);
  }

  const cuts = [-2.3, -1.94, -.82, .82, 1.94, 2.3];
  for (let lane = 0; lane < cuts.length - 1; lane++) {
    const limit = 74 + 8 * seed(lane);
    for (let z = 4, row = 0; z < limit; row++) {
      const end = z + 1.25 + 1.43 * seed(row + lane*19);
      slab(cuts[lane], cuts[lane+1], z, end, .04);
      z = end;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("edges", new Float32BufferAttribute(edges, 4));
  geometry.setIndex(indices);
  return geometry;
}

const pavingVertex = `
  attribute vec4 edges;
  varying vec4 edge;
  varying vec3 p;
  void main() {
    edge = edges;
    p = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;

const pavingFragment = `
  ${basinNoise}
  varying vec4 edge;
  varying vec3 p;
  void main() {
    float x = abs(p.x);
    float z = p.z;
    float id = hash(p.xz-edge.xz);
    float grain = haze(p.xz*vec2(8.,35.));
    float mineral = haze(p.xz*vec2(2.,4.)+id*13.);
    float joint = min(min(edge.x,edge.y),min(edge.z,edge.w));
    float footprint = fwidth(z);
    float detail = 1.-smoothstep(.08,1.5,footprint);
    float bevel = exp(-joint*34.) * detail;
    float gap = smoothstep(.004,.024,joint);
    float width = max(fwidth(x),.001);
    float rail = abs(x-2.13);
    float gold = (1.-smoothstep(.008,.019+width,rail))*min(1.,.022/width);
    float inlay = exp(-abs(x-.82)*68.) * smoothstep(.28,.68,mineral);
    float shine = exp(-x*(2.4+mineral))*(.25+.75*grain);
    vec3 warm = vec3(1.,.51,.16);
    vec3 stone = vec3(.014,.012,.016)*(.34+id*.48+mineral*.51);
    stone += warm*(.11*shine + .046*bevel + .28*gold + .21*inlay*detail);
    stone *= mix(1.,.16+.84*gap,detail);
    // Dissolve the last courses into the existing water highlight.
    float end = 1.-smoothstep(43.,72.,z+3.*mineral);
    gl_FragColor = vec4(stone,end);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function CitadelApproach() {
  const paving = useMemo(buildPaving, []);
  return (
    <mesh geometry={paving} renderOrder={1}>
      <shaderMaterial transparent depthWrite={false}
        vertexShader={pavingVertex} fragmentShader={pavingFragment} />
    </mesh>
  );
}
