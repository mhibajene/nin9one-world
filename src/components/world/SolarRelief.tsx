import { useMemo } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute } from "three";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";

// Taper the outer rays against the pointed opening. Longer rays above the
// mark continue the vertical rhythm of the spires.
function sunburst() {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < 64; i++) {
    const angle = Math.PI * i / 32;
    const x = Math.cos(angle), y = Math.sin(angle);
    const outer = 2.28 + .38 * Math.abs(x) + 1.74 * Math.max(y, 0) ** 8;
    const length = i % 2 ? (outer + 1.84) / 2 : outer;
    const n = positions.length / 3;
    for (const [radius, offset, depth] of [
      [1.8, -.064, 0], [1.8, .064, 0], [1.8, 0, .13], [length, 0, -.035],
    ]) {
      positions.push(radius*x - offset*y, radius*y + offset*x, depth);
    }
    indices.push(n, n+2, n+3, n+2, n+1, n+3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// A fixed high reflection, seen from a changing angle as the visitor moves.
const vertex = `
  varying vec3 N, world;
  void main() {
    world = (modelMatrix * vec4(position,1.)).xyz;
    N = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
  }
`;
const fragment = `
  varying vec3 N, world;
  void main() {
    vec3 view = normalize(cameraPosition - world);
    vec3 light = normalize(vec3(-.55,.76,.68));
    vec3 n = normalize(N * mat3(viewMatrix));
    float h = max(0.,dot(n,normalize(light + view)));
    float edge = pow(1.-clamp(abs(dot(view,n)),0.,1.),3.);
    float cut = .93 + .07*sin(185.*world.y+sin(80.*world.x)*3.);
    vec3 c = vec3(1.,.52,.16)*(.065+.53*max(0.,dot(n,light))+.32*edge)*cut;
    c += vec3(1.,.76,.45)*(pow(h,12.)+.9*pow(h,65.));
    gl_FragColor = vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function SolarRelief() {
  const rays = useMemo(sunburst, []);
  return (
    <group position={[0,11.716,4.74]}>
      <mesh geometry={rays}>
        <meshStandardMaterial side={DoubleSide} flatShading color={palette.celestialGold.signalMuted}
          emissive={palette.celestialGold.trace} emissiveIntensity={1.45} metalness={.62} roughness={.36} />
      </mesh>
      {[.48, 1.23, 1.82, 1.96].map(radius => (
        <mesh key={radius} position-z={.09}>
          <torusGeometry args={[radius, radius === 1.82 ? .078 : .025, 10, 96]} />
          <shaderMaterial vertexShader={vertex} fragmentShader={fragment} />
        </mesh>
      ))}
      <mesh position-z={.17} scale={[1,1,.72]}>
        <sphereGeometry args={[.43,48,32]} />
        <shaderMaterial vertexShader={vertex} fragmentShader={fragment} />
      </mesh>
    </group>
  );
}
