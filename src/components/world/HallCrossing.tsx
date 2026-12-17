import { AdditiveBlending } from "three";
import { hallBays } from "@/data/citadelHall";

// The plane through the shaft and the long axis of its footprint coincide.
const z = (hallBays[1] + hallBays[2]) / 2;
const slope = .63;
const lean = .39;

export const crossingLight = `
float crossingAt(vec2 p) {
  vec2 d = vec2(p.x*.29, (p.y - (${z.toFixed(1)}) + p.x*${slope})*.93);
  return exp(-dot(d,d));
}`;

// Redistribute a few existing motes in the same sloping volume.
export function lightMote(i: number) {
  const y = 1.5 + 16 * Math.abs(Math.sin(i * 3.76));
  const x = lean*y + 1.75*Math.sin(i*11.18);
  return [x, y, z - slope*x + Math.cos(i*2.7)];
}

const vertex = `
varying vec2 xy;
void main() {
  vec4 world = modelMatrix * vec4(position,1.);
  xy = world.xy;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const fragment = `
varying vec2 xy;
void main() {
  float height = xy.y;
  float x = (xy.x-height*${lean}) / max(.7, 2.7-height*.055);
  float shaft = exp(-x*x*1.45) * (.61+.17*cos(x*8.)+.09*cos(19.*x+.8));
  float fade = (1.-smoothstep(19.,32.,height))*smoothstep(.6,5.,1./gl_FragCoord.w);
  gl_FragColor = vec4(1.,.68,.35,shaft*fade*.26);
}`;

export function HallCrossing() {
  return (
    <group position-z={z} rotation-y={Math.atan(slope)}>
      <mesh position={[5,16,0]}>
        <planeGeometry args={[31,32]} />
        <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending}
          vertexShader={vertex} fragmentShader={fragment} />
      </mesh>
    </group>
  );
}
