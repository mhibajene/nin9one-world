import { crossingLight } from "./HallCrossing";
import { hallSeam } from "./HallSeam";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { hallCentre, hallLength, aisleWidth, hallBays } from "@/data/citadelHall";
import { bayLight, mineral } from "./HallLight";

const vertex = `
varying vec3 surface;
void main() {
  vec4 world = modelMatrix * vec4(position,1.);
  surface = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

// Project the bay lights onto the water along the reflected sightline.
// Stretch their reflections across wavelets without rendering the Hall twice.
const water = `
varying vec3 surface;
uniform float time;
${mineral}
${bayLight}
${hallSeam}
${crossingLight}
void main() {
  vec2 p = surface.xz;
  vec2 ray = p - cameraPosition.xz;
  float x = abs(p.x);
  float detail = 1.-smoothstep(.08,.65,fwidth(p.y));
  vec2 q = p * vec2(1.9,12.);
  float swell = noise2(q*.29 + vec2(time*.13,time*.27));
  float wave = noise2(q + vec2(swell*2.,-time*.46));
  float crest = noise2(q*2.3 + vec2(time*.32,wave*2.));
  float ripple = (swell-.5)*.59 + detail*((wave-.5)*.71+(crest-.5)*.39);
  float reach = clamp((9.875-x)/max(.1,abs(ray.x)),0.,4.);
  float z = p.y + ray.y*reach + ripple*3.;
  float bay = abs(mod(z - (${hallBays[0].toFixed(1)})+5.,10.)-5.);
  float pier = smoothstep(1.2,2.5,bay);
  float lamp = exp(-bay*2.8)*exp(-abs(x-3.1)*.42);
  float edge = exp(-abs(x-${(aisleWidth/2).toFixed(1)})*5.);
  float fleck = smoothstep(.12,.52,ripple);
  vec3 c = vec3(.004,.008,.011)*(.6+swell*.65);
  c += vec3(.034,.065,.081)*pier*bayLightAt(z)*(.24+fleck*1.8)*(.55+wave*detail);
  float glint = fleck*(.28+.72*swell);
  c += vec3(1.,.48,.14)*((.022+glint*1.3)*(lamp+edge*.31)+glint*.038);
  float crossing = crossingAt(p + vec2(0.,ripple*1.25));
  c += vec3(1.,.6,.23)*crossing*(.06+.92*fleck);
  // A shallow shelf falls away from the dry edge. Let the existing
  // reflected light break over the mineral as the wavelets pass.
  float footprint = fwidth(p.y);
  if (p.x < 0. && x < 7. && abs(p.y+45.) < 10.) {
    float depth = smoothstep(0.,2.,x-${(aisleWidth/2).toFixed(1)});
    vec3 below = refract(normalize(surface-cameraPosition),vec3(0.,1.,0.),.75);
    vec2 bed = p + depth*(below.xz*.48 + vec2(.43,-.91)*ripple);
    vec3 vein = mineralSeam(bed,footprint);
    c += vein*mix(vec3(.74,.78,.74),vec3(.19,.39,.43),depth);
    c += vec3(1.,.49,.13)*fleck*vein.r*1.5;
  }
  gl_FragColor = vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function HallPools({ motionEnabled }: { motionEnabled: boolean }) {
  // Pass uniforms at construction. Fiber copies individual uniform props,
  // which would leave the clock advanced here detached from both pools.
  const parameters = useMemo(() => ({
    uniforms: { time: { value: 0 } },
    vertexShader: vertex,
    fragmentShader: water,
  }), []);
  useFrame(({ camera }, delta) => {
    if (motionEnabled && camera.position.z < 3) parameters.uniforms.time.value += Math.min(delta, .08);
  });
  const width = 18 - aisleWidth / 2;
  return (
    <>
      {[-1, 1].map(side => (
        <mesh key={side} position={[side * (18 - width / 2), .005, hallCentre]} rotation-x={-Math.PI/2}>
          <planeGeometry args={[width, hallLength]} />
          <shaderMaterial args={[parameters]} />
        </mesh>
      ))}
    </>
  );
}
