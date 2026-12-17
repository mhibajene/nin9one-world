import { Shape } from "three";
import { hallEnd } from "@/data/citadelHall";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";
import { mineral } from "./HallLight";
import { Stone } from "./CitadelThreshold";

// Each reveal has a full-depth return and a narrow lip facing the aisle.
function lancet(inner: number, outer: number) {
  const shape = new Shape();
  shape.moveTo(-outer, 0);
  shape.lineTo(-outer, 0.52);
  shape.quadraticCurveTo(-outer, 0.81, 0, outer);
  shape.quadraticCurveTo(outer, 0.81, outer, 0.52);
  shape.lineTo(outer, 0);
  shape.lineTo(inner, 0);
  shape.lineTo(inner, 0.52);
  shape.quadraticCurveTo(inner, 0.8, 0, inner);
  shape.quadraticCurveTo(-inner, 0.8, -inner, 0.52);
  shape.lineTo(-inner, 0);
  shape.closePath();
  return shape;
}

const returnProfile = lancet(0.9, 1.09);
const lip = lancet(0.895, 0.905);
const extrusion = { depth: 1, bevelEnabled: false, curveSegments: 20 };
const reveals = [1, 0.83, 0.68, 0.55, 0.44];

// The stop looks almost level across the treads. Carry a little reflected
// light down the risers so the upper steps still read at that angle.
const stepVertex = `
varying vec3 surface;
varying float upward;
void main() {
  vec4 world = modelMatrix * vec4(position,1.);
  surface = world.xyz;
  upward = max(0.,normal.y);
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const stepFinish = `
varying vec3 surface;
varying float upward;
${mineral}
void main() {
  float grain = stone(vec2(surface.x*1.7, surface.z+surface.y*4.));
  float rise = smoothstep(.55,1.36,surface.y);
  float pool = exp(-surface.x*surface.x*.19);
  float reflected = rise*(.07+.93*pool)*(.36+.82*grain)*(.32+.68*upward);
  vec3 stoneColor = vec3(.005,.004,.006)*(.45+grain);
  gl_FragColor = vec4(stoneColor + vec3(.74,.35,.11)*reflected,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function HallRecess() {
  return (
    <group position-z={hallEnd}>
      {reveals.map((scale, i) => (
        <group key={scale} position-z={10 - i * 2.25} scale={[5.1 * scale, 13.4 * scale, 1.7]}>
          <mesh>
            <extrudeGeometry args={[returnProfile, extrusion]} />
            <meshStandardMaterial color="#21191e" metalness={0.38} roughness={0.46} />
          </mesh>
          <mesh position-z={1.005}>
            <shapeGeometry args={[lip, 20]} />
            <meshBasicMaterial color={i % 2 ? palette.celestialGold.trace : palette.celestialGold.signalWarm} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position-y={0.15 + i * 0.22}>
          <mesh position-z={9 - i * 0.52}>
            <boxGeometry args={[14 - i * 1.1, 0.22, 15 - i * 1.04]} />
            <shaderMaterial vertexShader={stepVertex} fragmentShader={stepFinish} />
          </mesh>
          <Stone at={[0, 0.095, 16.5 - i * 1.04]}
            size={[13.9 - i * 1.1, 0.03, 0.05]} color={palette.celestialGold.trace} />
        </group>
      ))}
    </group>
  );
}
