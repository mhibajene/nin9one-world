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
