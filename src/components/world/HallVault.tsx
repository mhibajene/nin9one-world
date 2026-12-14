import { useLayoutEffect, useRef } from "react";
import { Matrix4, Quaternion, Vector3, type InstancedMesh } from "three";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";

type Point = [number, number, number];
const up = new Vector3(0, 1, 0);

function rib(from: Point, to: Point, radius: number) {
  const start = new Vector3(...from);
  const axis = new Vector3(...to).sub(start);
  const length = axis.length();
  const mid = start.addScaledVector(axis, 0.5);
  return new Matrix4().compose(
    mid,
    new Quaternion().setFromUnitVectors(up, axis.normalize()),
    new Vector3(radius, length + radius * 0.4, radius),
  );
}

function branches(bays: number[]) {
  const stone: Matrix4[] = [];
  const seams: Matrix4[] = [];
  for (const z of bays) {
    for (const side of [-1, 1]) {
      const fork: Point = [side * 8, 10, z];
      const elbow: Point = [side * 4.9, 20, z];
      stone.push(
        rib([side * 9.3, 0, z], fork, 1.62),
        rib(fork, elbow, 0.94),
        rib(fork, [side * 12, 27, z], 0.8),
        rib([side * 9.7, 7, z], [side * 10.5, 34, z], 0.52),
      );
      for (const offset of [-5, 5]) {
        stone.push(
          rib(elbow, [0, 33, z + offset], 0.61),
          rib(fork, [side * 7, 23, z + offset], 0.48),
          rib([side * 7, 23, z + offset], [side * 3, 34, z + offset], 0.36),
        );
      }
      seams.push(
        rib([side * 8.02, 1, z + 0.6], [side * 7.22, 10, z + 0.35], 0.032),
        rib([side * 7.22, 10, z + 0.35], [side * 4.48, 20, z + 0.23], 0.04),
        rib([side * 4.48, 20, z + 0.23], [0, 33, z + 5], 0.035),
      );
    }
  }
  return { stone, seams };
}

export function HallVault({ bays }: { bays: number[] }) {
  const stone = useRef<InstancedMesh>(null);
  const seams = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const matrices = branches(bays);
    for (const [mesh, transforms] of [[stone.current, matrices.stone], [seams.current, matrices.seams]] as const) {
      if (!mesh) continue;
      transforms.forEach((transform, i) => mesh.setMatrixAt(i, transform));
      mesh.count = transforms.length;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [bays]);
  return (
    <>
      <instancedMesh ref={stone} args={[undefined, undefined, bays.length * 20]}>
        <cylinderGeometry args={[0.58, 1, 1, 7]} />
        <meshStandardMaterial color="#30242a" metalness={0.45} roughness={0.49} flatShading />
      </instancedMesh>
      <instancedMesh ref={seams} args={[undefined, undefined, bays.length * 6]}>
        <cylinderGeometry args={[0.5, 1, 1, 5]} />
        <meshBasicMaterial color={palette.celestialGold.signalMuted} />
      </instancedMesh>
      <pointLight position={[0, 25, -51]} intensity={1450} distance={57} color={palette.celestialGold.halo} />
    </>
  );
}
