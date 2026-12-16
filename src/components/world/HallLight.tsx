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
  float crown = exp(-length((p-vec2(0.,29.))*vec2(.26,.17)));
  float foot = exp(-length(p*vec2(.24,.16)));
  float rim = exp(-abs(abs(p.x)-8.)*.55) * exp(-p.y*.062);
  vec3 amber = vec3(1.,.46,.14);
  vec3 c = vec3(.009,.007,.01)*(.18+mass);
  c += amber*(.027+vein*1.23)*(crown+foot+.42*rim)*(.28+mass);
  c += amber*(.21*crown+.19*foot);
  // Keep a dark margin inside the last arch. Let the stone break up the glow.
  vec2 landing = vec2(p.x + .13*(mass-.5), p.y-1.5);
  float spill = exp(-length(landing*vec2(1.55,.46)));
  float core = exp(-length(landing*vec2(4.8,.69)));
  c += vec3(.93,.47,.16)*spill*(.62+.64*mass) + vec3(.62,.4,.2)*core;
  gl_FragColor = vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Use the same world-space falloff at the wall, plinth and reflected bay.
// Leave the middle stretch around the seam just bright enough to read.
export const bayLight = `
float bayLightAt(float z) {
  return .3 + .7*smoothstep(-.72,.96,cos((z+43.)*.21));
}`;

const waterlineVertex = `
varying vec2 v;
void main() {
  vec4 world = modelMatrix * vec4(position,1.);
  v = world.zy;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const bounce = `
${bayLight}
varying vec2 v;
${mineral}
void main() {
  float grit = noise2(v*vec2(4.,3.));
  float band = exp(-v.y*2.9)*(.46+grit*.54)*bayLightAt(v.x);
  gl_FragColor = vec4(vec3(.004,.004,.006)+vec3(.046,.091,.12)*band,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function HallPlinth() {
  return (
    <mesh position={[10,.5,0]}>
      <boxGeometry args={[4.7,1,3.5]} />
      <shaderMaterial vertexShader={waterlineVertex} fragmentShader={bounce} />
    </mesh>
  );
}

const sideLight = `
${bayLight}
varying vec2 v;
void main() {
  float wash = pow(max(0.,1.-v.y/24.),3.)*bayLightAt(v.x);
  gl_FragColor = vec4(.55,.84,.93,wash*.27);
}`;

// Feathered shafts occupy separate depths so the ribs occlude them on approach.
const shafts = `
varying vec2 v;
void main() {
  float t = 1.-v.y;
  float x = (v.x-.5)/(t+.14);
  float beam = exp(-abs(x)*16.) + .54*exp(-abs(x-.09)*67.)
    + .29*exp(-abs(x+.13)*46.) + .18*exp(-abs(x+.05)*95.);
  float fade = smoothstep(0.,.21,t)*smoothstep(0.,.47,v.y)
    * (1.-smoothstep(.34,.5,abs(v.x-.5)));
  gl_FragColor = vec4(1.,.62,.28,beam*fade*.195*smoothstep(1.,10.,1./gl_FragCoord.w));
}`;

export function HallLight() {
  return (
    <group position-z={hallEnd}>
      <mesh position={[0,hallHeight/2,0.55]}>
        <planeGeometry args={[36,hallHeight]} />
        <shaderMaterial vertexShader={hallVertex} fragmentShader={wall} />
      </mesh>
      {[-1,1].map(side => (
        <mesh key={side} position={[side*17.4,12,48]} rotation-y={-side*Math.PI/2}>
          <planeGeometry args={[96,24]} />
          <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending}
            vertexShader={waterlineVertex} fragmentShader={sideLight} />
        </mesh>
      ))}
      <mesh position={[-2,22,41]} rotation-z={-.24}>
        <planeGeometry args={[23,46]} />
        <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending}
          vertexShader={hallVertex} fragmentShader={shafts} />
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
