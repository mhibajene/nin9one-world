import { Light, Mesh, Points, Scene, type Camera, type Group, type WebGLRenderer } from "three";

// The exterior lights disappear at the threshold. Compile against just the
// Hall lights, without changing visibility or drawing an extra scene.
export function* prepareHall(hall: Group, scene: Scene, gl: WebGLRenderer, camera: Camera) {
  const lighting = new Scene();
  lighting.fog = scene.fog;
  lighting.environment = scene.environment;
  const surfaces: (Mesh | Points)[] = [];
  hall.traverse(object => {
    if (object instanceof Light) lighting.add(object.clone());
    if (object instanceof Mesh || object instanceof Points) surfaces.push(object);
  });

  // Stop after one new program or 2 ms of cached materials. A single
  // driver call can take longer than the budget and cannot be interrupted.
  let count = gl.info.programs?.length;
  let started = performance.now();
  for (const surface of surfaces) {
    gl.compile(surface, camera, lighting);
    if (gl.info.programs?.length !== count || performance.now() - started >= 2) {
      yield;
      count = gl.info.programs?.length;
      started = performance.now();
    }
  }
}
