import { GreatThreshold } from "./GreatThreshold";
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import { MathUtils, type Group, type MeshBasicMaterial } from "three";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";

export function Stone({
  at, size, color = palette.obsidianMatter.upper, tilt = 0,
}: {
  at: [number, number, number];
  size: [number, number, number];
  color?: string;
  tilt?: number;
}) {
  return (
    <mesh position={at} rotation-z={tilt}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

export function CitadelThreshold({ children }: { children: ReactNode }) {
  const outside = useRef<Group>(null);
  const shade = useRef<MeshBasicMaterial>(null);
  useFrame(({camera}) => {
    // The passage masks the solid exterior blockout before it leaves view.
    const z = camera.position.z;
    if (outside.current) outside.current.visible = z >= 3;
    if (shade.current) shade.current.opacity = MathUtils.smoothstep(z, 0.6, 3);
  });
  return (
    <>
      <group ref={outside}>{children}<GreatThreshold /></group>
      <Stone at={[0,-0.12,-2]} size={[5,0.4,12]} />
      <Stone at={[0,5.45,-2]} size={[6,1,12]} />
      {[-1,1].map(side => (
        <group key={side} scale-x={side}>
          <Stone at={[2.6,2.5,-2]} size={[1,5,12]} />
          <Stone at={[3.45,2.9,0]} size={[1.8,6.2,8]} tilt={0.19} color={palette.obsidianMatter.edge} />
          {[4,2,0,-2,-4,-6,-7.9].map((z,i) => (
            <group key={z} position-z={z}>
              <Stone at={[2.04,2.5,0]} size={[0.28,5,0.28]} color={palette.obsidianMatter.base} />
              <Stone at={[1.89,2.5,0.14]} size={[0.034,4.92,0.03]} color={i===0 ? palette.celestialGold.halo : palette.celestialGold.trace} />
              <Stone at={[1.02,4.85,0]} size={[2.04,0.15,0.3]} color={palette.obsidianMatter.base} />
              <Stone at={[1.8,0.1,-0.8]} size={[0.035,0.02,1.58]} color={palette.celestialGold.signalMuted} />
            </group>
          ))}
          <Stone at={[1,4.97,4.16]} size={[2,0.035,0.03]} color={palette.celestialGold.halo} />
        </group>
      ))}
      <mesh position={[0,2.5,0.45]}>
        <planeGeometry args={[4.3,5]} />
        <meshBasicMaterial ref={shade} transparent color={palette.obsidianMatter.base} />
      </mesh>
    </>
  );
}
