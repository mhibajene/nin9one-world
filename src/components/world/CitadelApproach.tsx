import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";

export function CitadelApproach() {
  return (
    <group>
      {Array.from({ length: 14 }, (_, index) => (
        <group key={index} position={[0, 0, 2 + index * 4]}>
          <mesh position={[0,-0.12,0]} receiveShadow>
            <boxGeometry args={[4.6,0.32,3.96]} />
            <meshStandardMaterial color={palette.obsidianMatter.edge} roughness={0.77} metalness={0.3} emissive={palette.obsidianMatter.low} />
          </mesh>
          {[-1,1].map(side => (
            <group key={side} position={[side*2.22,0,0]}>
              <mesh position={[0,0.085,0]}>
                <boxGeometry args={[0.024,0.01,3.88]} />
                <meshBasicMaterial color={palette.celestialGold.trace} />
              </mesh>
              {index % 3 === 1 && (
                <mesh position={[side*1.25,0.6,0]} rotation={[0,0.35,-side*0.16]}>
                  <cylinderGeometry args={[0.19,0.55,2.6,5]} />
                  <meshStandardMaterial color={palette.obsidianMatter.upper} flatShading />
                </mesh>
              )}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
