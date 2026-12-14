import { Shape } from "three";
import { hallEnd } from "@/data/citadelHall";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";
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
          <Stone at={[0, 0, 9 - i * 0.52]}
            size={[14 - i * 1.1, 0.22, 15 - i * 1.04]}
            color={i % 2 ? palette.obsidianMatter.edge : palette.obsidianMatter.upper} />
          <Stone at={[0, 0.095, 16.5 - i * 1.04]}
            size={[13.9 - i * 1.1, 0.03, 0.05]} color={palette.celestialGold.trace} />
        </group>
      ))}
    </group>
  );
}
