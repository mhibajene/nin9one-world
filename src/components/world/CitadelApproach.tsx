import { useMemo } from "react";
import { BufferGeometry, DodecahedronGeometry, Float32BufferAttribute, Vector3 } from "three";
import { BasinRockMaterial, basinNoise } from "./BasinRockMaterial";

// A single indexed surface. Each slab has its own local coordinates for
// bevels and seams, with a shared world-space reflection across the joints.
function buildPaving() {
  const vertices: number[] = [];
  const edges: number[] = [];
  const indices: number[] = [];
  const seed = (i: number) => .5 + .5 * Math.sin(i * 71.73 + 1.3);
  // Close the sides down to the water, including under the broad first step.
  function skirt(x: number, start: number, end: number, y: number) {
    const n = vertices.length / 3;
    for (const h of [-.26,y]) {
      for (const z of [start,end]) {
        vertices.push(x,h,z);
        edges.push(0,0,0,0);
      }
    }
    if (x < 0) indices.push(n,n+1,n+2, n+1,n+3,n+2);
    else indices.push(n,n+2,n+1, n+1,n+2,n+3);
  }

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

  // The seven low risers join the passage floor at y=.08. Keep the
  // camera on the existing route without a per-step bob.
  const base = -.13;
  const rise = (.08 - base) / 7;
  for (let i = 0; i < 7; i++) {
    const front = 16 - i * 1.28;
    const width = 5.2 - i * .23;
    const y = base + (i + 1) * rise;
    const n = vertices.length / 3;
    for (const h of [i === 0 ? -.26 : y-rise,y]) {
      for (const x of [-width,width]) {
        vertices.push(x,h,front);
        edges.push(x+width,width-x,0,0);
      }
    }
    indices.push(n,n+1,n+2, n+1,n+3,n+2);
    const back = i === 6 ? 4 : 16 - (i+1)*1.28;
    skirt(-width,back,front,y);
    skirt(width,back,front,y);
    const joints = [-width, -2.3, -1.55, 0, 1.55, 2.3, width];
    for (let j=1; j<joints.length; j++) {
      slab(joints[j-1],joints[j],back,front,y);
    }
  }

  const cuts = [-2.3, -1.94, -.82, .82, 1.94, 2.3];
  for (let lane = 0; lane < cuts.length - 1; lane++) {
    const limit = 74 + 8 * seed(lane);
    for (let z = 16, row = 0; z < limit; row++) {
      const end = z + 1.25 + 1.43 * seed(row + lane*19);
      slab(cuts[lane], cuts[lane+1], z, end, base);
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
    float id = hash(floor((p.xz-edge.xz)*100.+.5));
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
    float landing = 1.-smoothstep(15.99,16.01,z);
    float pool = exp(-abs(x-2.5)*.96-abs(z-9.)*.32);
    float falloff = smoothstep(4.,8.,z);
    float lip = exp(-edge.w*28.) * (.22+.78*detail);
    float guide = exp(-abs(x-1.55)*64.);
    stone += landing*warm*(.24*pool + .21*lip + .13*guide)*(.52+.48*mineral);
    if (edge.z+edge.w < .001) stone = warm*(.042+.17*pool)*(.5+grain);
    if (edge.x+edge.y < .001) stone = vec3(.008,.006,.007);
    stone *= mix(.08,1.,falloff);
    // Dissolve the last courses into the existing water highlight.
    float end = 1.-smoothstep(43.,72.,z+3.*mineral);
    gl_FragColor = vec4(stone,end);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Broken stone shoulders leave a full slab of clearance on either side.
const shoulders = [
  [-4.8, 15.5, 1.52, 1.1], [-4.1, 13.2, .86, 1.61],
  [-5.35, 12.5, 1.14, 2.33], [-3.52, 10.7, .72, .69],
  [4.65, 16.1, 1.21, .72], [3.97, 14.6, .71, .55],
  [4.83, 12.4, 1.38, 1.87], [3.58, 11.6, .6, 1.16],
  [4.08, 9.3, 1.05, .82],
] as const;

// Merge the angular outcrops into one bank mesh. Offset shared positions
// deterministically, then shade each fracture by its face orientation.
function buildShoulders() {
  const rock = new DodecahedronGeometry(1, 2);
  const source = rock.getAttribute("position");
  const vertices: number[] = [];
  const colors: number[] = [];
  const axis = new Vector3(0,1,0);
  const face = [new Vector3(), new Vector3(), new Vector3()];
  const normal = new Vector3();
  const edge = new Vector3();
  shoulders.forEach(([x,z,r,h],i) => {
    for (let j=0; j<source.count; j+=3) {
      face.forEach((v,k) => {
        v.fromBufferAttribute(source,j+k).applyAxisAngle(axis,i*.87);
        const split = Math.sin(v.x*8 + v.z*5 + i) * Math.cos(v.y*7);
        v.multiplyScalar(.89 + .19*split);
        v.set(x + r*(v.x + .23*v.y), h*v.y-.15, z + r*v.z);
        vertices.push(v.x,v.y,v.z);
      });
      normal.subVectors(face[1],face[0]).cross(edge.subVectors(face[2],face[0])).normalize();
      const light = .009 + .055*Math.max(0,normal.y*.7 - Math.sign(x)*normal.x*.5);
      for (let k=0;k<3;k++) colors.push(light,light*.7,light*.56);
    }
  });
  rock.dispose();
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices,3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors,3));
  return geometry;
}

export function CitadelApproach() {
  const paving = useMemo(buildPaving, []);
  const banks = useMemo(buildShoulders, []);
  return (
    <group>
      <mesh geometry={banks}>
        <BasinRockMaterial />
      </mesh>
      <mesh geometry={paving} renderOrder={1}>
        <shaderMaterial transparent depthWrite={false}
          vertexShader={pavingVertex} fragmentShader={pavingFragment} />
      </mesh>
    </group>
  );
}
