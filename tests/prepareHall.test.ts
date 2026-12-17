import { test } from "node:test";
import { equal, notEqual, deepStrictEqual } from "node:assert/strict";
import { Camera, FogExp2, Group, Mesh, Points, PointLight, Scene, type Object3D, type WebGLRenderer } from "three";
import { prepareHall } from "../src/components/world/prepareHall";

function fixture() {
  const scene = new Scene();
  scene.fog = new FogExp2(0, .01);
  const hall = new Group();
  hall.visible = false;
  const lamp = new PointLight();
  const group = new Group();
  const surfaces = [new Mesh(), new Points(), new Mesh()];
  group.add(lamp, ...surfaces);
  hall.add(group);
  scene.add(hall, new PointLight());
  const camera = new Camera();
  const compiled: Object3D[] = [];
  const renderer = {
    info: { programs: compiled },
    extensions: { has: () => false },
    compile(surface: Object3D, view: Camera, lighting: Scene) {
      equal(view, camera);
      equal(lighting.fog, scene.fog);
      equal(lighting.children.length, 1);
      notEqual(lighting.children[0], lamp);
      equal(lighting.children[0].type, lamp.type);
      equal(hall.visible, false);
      equal(lamp.parent, group);
      compiled.push(surface);
    },
  };
  const job = prepareHall(hall, scene, renderer as unknown as WebGLRenderer, camera);
  return { job, compiled, surfaces };
}

test("preparation is lazy and yields after each new program with only Hall lights", () => {
  const { job, compiled, surfaces } = fixture();
  equal(compiled.length, 0);
  for (let i = 0; i < surfaces.length; i++) {
    equal(job.next().done, false);
    deepStrictEqual(compiled, surfaces.slice(0, i + 1));
  }
  equal(job.next().done, true);
  equal(job.next().done, true);
  equal(compiled.length, surfaces.length);
});

test("abandoning a partial pass schedules no remaining work", () => {
  const { job, compiled } = fixture();
  job.next();
  job.return();
  equal(job.next().done, true);
  equal(compiled.length, 1);
});

function cacheFixture(parallel = true) {
  const hall = new Group();
  const calls: string[] = [];
  const program = (label: string, ready = true) => ({
    isReady: () => { calls.push("check " + label); return ready; },
    getUniforms: () => calls.push("cache " + label),
  });
  const shared = program("shared");
  const removed = program("removed");
  const last = program("last");
  const programs = [shared, shared, undefined, {}, program("late", false), removed, last];
  const active = new Set<object>();
  const properties = new Map<object, { currentProgram: unknown }>();
  programs.forEach(currentProgram => {
    const mesh = new Mesh();
    hall.add(mesh);
    properties.set(mesh.material, { currentProgram });
    if (currentProgram) active.add(currentProgram);
  });
  const renderer = {
    extensions: { has: (name: string) => parallel && name === "KHR_parallel_shader_compile" },
    properties,
    info: { programs: Array.from(active) },
    compile: (mesh: Mesh) => new Set([mesh.material]),
  };
  const job = prepareHall(hall, new Scene(), renderer as unknown as WebGLRenderer, new Camera());
  return { job, calls, remove: () => { renderer.info.programs = renderer.info.programs.filter(p => p !== removed); } };
}

test("only one distinct ready program per frame, skipping missing, late and removed programs", t => {
  t.mock.method(performance, "now", () => 0);
  const { job, calls, remove } = cacheFixture();
  job.next();
  deepStrictEqual(calls, []);
  remove();
  for (const expected of ["shared", "late", "removed", "last"]) {
    const start = calls.length;
    job.next();
    const frame = calls.slice(start);
    if (expected === "removed") deepStrictEqual(frame, []);
    else if (expected === "late") deepStrictEqual(frame, ["check late"]);
    else deepStrictEqual(frame, ["check " + expected, "cache " + expected]);
  }
  equal(job.next().done, true);
});

test("without parallel compilation the renderer handles first use", () => {
  const { job, calls } = cacheFixture(false);
  Array.from(job);
  deepStrictEqual(calls, []);
});

test("entry during cache preparation abandons all remaining queries", t => {
  t.mock.method(performance, "now", () => 0);
  const { job, calls } = cacheFixture();
  job.next();
  job.next();
  job.return();
  equal(job.next().done, true);
  deepStrictEqual(calls, ["check shared", "cache shared"]);
});
