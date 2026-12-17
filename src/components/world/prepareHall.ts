import { Light, Mesh, Points, Scene, type Camera, type Group, type WebGLRenderer } from "three";

// Three r184 links during compile(), then fills its uniform and attribute
// caches together on first use. These internal hooks may change independently
// of the public renderer API. Missing hooks leave first use to the renderer.
type HallProgram = {
  isReady(): boolean;
  getUniforms(): unknown;
};

function preparedProgram(properties: unknown): HallProgram | undefined {
  const program = (properties as { currentProgram?: HallProgram } | undefined)?.currentProgram;
  if (typeof program?.isReady === "function" && typeof program.getUniforms === "function") {
    return program;
  }
}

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
  // Without parallel compilation Three reports ready even when a query
  // could block. Keep the existing compile-only path on those devices.
  const programs = gl.extensions.has("KHR_parallel_shader_compile")
    ? new Set<HallProgram>() : undefined;
  let count = gl.info.programs?.length;
  let started = performance.now();
  for (const surface of surfaces) {
    const materials = gl.compile(surface, camera, lighting);
    if (programs) {
      for (const material of materials) {
        const program = preparedProgram(gl.properties.get(material));
        if (program) programs.add(program);
      }
    }
    if (gl.info.programs?.length !== count || performance.now() - started >= 2) {
      yield;
      count = gl.info.programs?.length;
      started = performance.now();
    }
  }

  // Resume on a fresh exterior frame for each distinct program. Skip late
  // links and discarded programs. No timers or work survive early entry.
  if (!programs) return;
  for (const program of programs) {
    yield;
    if (gl.info.programs?.some(active => Object.is(active, program)) && program.isReady()) {
      program.getUniforms();
    }
  }
}
