import { useEffect, useState } from "react";
import { InstancedMesh, Matrix4, Mesh, type Group } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// One fluted support at several scales. Coordinates relative to the path.
const courses = [
  // offset, depth, width scale, height scale
  [4.55, 2.1, 0.94, 1.04],
  [7.2, -3.8, 1.33, 1.65],
  [11.7, -10, 1.62, 2.55],
  [6.2, -15, 1.58, 3.36],
  [16.4, -15, 1.25, 1.86],
  [22.8, -25, 1.08, 1.35],
] as const;

const placements = courses.flatMap(([x, z, width, height]) =>
  [-1, 1].map(side => new Matrix4()
    .makeScale(width, height, width)
    .setPosition(side * x, 0, z)),
);

function repeatSupport(model: Group) {
  const batches: InstancedMesh[] = [];
  model.updateMatrixWorld(true);
  model.traverse(part => {
    if (!(part instanceof Mesh)) return;
    const batch = new InstancedMesh(part.geometry, part.material, placements.length);
    placements.forEach((matrix, index) => {
      batch.setMatrixAt(index, matrix.clone().multiply(part.matrixWorld));
    });
    batches.push(batch);
  });
  return batches;
}

export function CitadelSupports() {
  const [supports, setSupports] = useState<InstancedMesh[]>([]);

  useEffect(() => {
    let active = true;
    let batches: InstancedMesh[] = [];
    function dispose() {
      for (const batch of batches) {
        batch.dispose();
        batch.geometry.dispose();
        const materials = Array.isArray(batch.material) ? batch.material : [batch.material];
        materials.forEach(material => material.dispose());
      }
    }

    // The underlying mass and entrance remain usable if the relief is unavailable.
    new GLTFLoader().load("/models/obsidian-support.glb", ({ scene }) => {
      batches = repeatSupport(scene);
      if (active) setSupports(batches);
      else dispose();
    }, undefined, () => {
      if (active) console.warn("Citadel support relief unavailable");
    });
    return () => {
      active = false;
      dispose();
    };
  }, []);

  return (
    <group>
      <directionalLight position={[-28, 24, 12]} color="#ffd29b" intensity={1.85} />
      {supports.map(batch => <primitive key={batch.uuid} object={batch} />)}
    </group>
  );
}
