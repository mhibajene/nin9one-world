import { AdditiveBlending } from "three";
import { hallEnd, hallHeight } from "@/data/citadelHall";

export const hallVertex = `
varying vec2 v;
void main() {
  v = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;

export const mineral = `
float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.103,.0973));
  q += dot(q, q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float stone(vec2 p) {
  return .54*noise2(p)+.26*noise2(p*2.7)+.14*noise2(p*6.9)+.06*noise2(p*18.);
}`;

const wall = `
varying vec2 v;
${mineral}
void main() {
  vec2 p = vec2((v.x-.5)*36., v.y*${hallHeight.toFixed(1)});
  vec2 q = p*vec2(.32,.46);
  float mass = stone(q);
  float fleck = noise2(p*9.);
  float fault = abs(stone(q*1.85+mass*3.)-.51);
  float vein = exp(-fault*49.) * smoothstep(.44,.74,mass) * (.17+fleck);
  float crown = exp(-length((p-vec2(0.,29.))*vec2(.16,.105)));
  float foot = exp(-length(p*vec2(.19,.13)));
  float rim = exp(-abs(abs(p.x)-8.)*.55) * exp(-p.y*.062);
  vec3 amber = vec3(1.,.46,.14);
  vec3 c = vec3(.009,.007,.01)*(.18+mass);
  c += amber*(.055+vein*1.85)*(crown+foot+rim)*(.28+mass);
  c += amber*(.31*crown+.25*foot);
  c += vec3(1.6,.97,.46)*exp(-length((p-vec2(0.,1.))*vec2(.86,.51)));
  gl_FragColor = vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Feathered shafts occupy separate depths so the ribs occlude them on approach.
const shafts = `
varying vec2 v;
void main() {
  float t = 1.-v.y;
  float x = (v.x-.5)/(t+.14);
  float beam = exp(-abs(x)*6.) + .62*exp(-abs(x-.15)*47.)
    + .38*exp(-abs(x+.23)*31.) + .21*exp(-abs(x+.09)*89.);
  float fade = smoothstep(0.,.21,t)*smoothstep(0.,.47,v.y)
    * (1.-smoothstep(.34,.5,abs(v.x-.5)));
  gl_FragColor = vec4(1.,.62,.28,beam*fade*.105);
}`;

export function HallLight() {
  return (
    <group position-z={hallEnd}>
      <mesh position={[0,hallHeight/2,0.55]}>
        <planeGeometry args={[36,hallHeight]} />
        <shaderMaterial vertexShader={hallVertex} fragmentShader={wall} />
      </mesh>
      {[-1,1].map(side => (
        <mesh key={side} position={[side*5,15,side===1 ? 13 : 18]} rotation-z={side*.35}>
          <planeGeometry args={[17,30]} />
          <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending}
            vertexShader={hallVertex} fragmentShader={shafts} />
        </mesh>
      ))}
    </group>
  );
}
