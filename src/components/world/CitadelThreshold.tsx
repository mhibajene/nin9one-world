import { GreatThreshold, PassageVault } from "./GreatThreshold";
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
  const veil = useRef<MeshBasicMaterial>(null);
  useFrame(({camera}) => {
    // The passage masks the solid exterior blockout before it leaves view.
    const z = camera.position.z;
    if (outside.current) outside.current.visible = z >= 3;
    if (shade.current) shade.current.opacity = MathUtils.smoothstep(z, 0.6, 3);
    // Reveal the aisle over the remaining passage, reversible at any speed.
    if (veil.current) veil.current.opacity = MathUtils.smoothstep(z, -6.6, 1.4);
  });
  return (
    <>
      <group ref={outside}>{children}<GreatThreshold /></group>
      <Stone at={[0,-0.12,-2]} size={[5,0.4,12]} />
      <PassageVault />
      {[-1,1].map(side => (
        <group key={side} scale-x={side}>
          {[4,2,0,-2,-4,-6,-7.9].map((z,i) => (
            <Stone key={z} at={[1.55,0.095,z-0.8]} size={[0.028,0.02,1.58]}
              color={i < 2 || i > 4 ? palette.celestialGold.signalMuted : palette.celestialGold.trace} />
          ))}
        </group>
      ))}
      <mesh position={[0,3,-6.9]} renderOrder={20}>
        <planeGeometry args={[4.1,6]} />
        <meshBasicMaterial ref={veil} transparent depthWrite={false} color={palette.obsidianMatter.base} />
      </mesh>
      <mesh position={[0,4,0.45]}>
        <planeGeometry args={[4.3,8]} />
        <meshBasicMaterial ref={shade} transparent color={palette.obsidianMatter.base} />
      </mesh>
    </>
  );
}
