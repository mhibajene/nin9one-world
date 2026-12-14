import { DoubleSide } from "three";

export const basinNoise = `
float hash(vec2 q) {
  vec3 v = fract(q.xyx * .1031);
  v += dot(v, v.yzx + 33.33);
  return fract((v.x + v.y) * v.z);
}
float haze(vec2 q) {
  vec2 i = floor(q), f = fract(q);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y);
}
`;

// Both banks and cliffs sample the same air in world space. The low haze
// thins on approach while the mineral highlights stay fixed to the rock.
const vertexShader = `
varying vec3 rock;
varying vec3 point;
void main() {
  rock = color;
  point = (modelMatrix * vec4(position, 1.)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
}`;

const fragmentShader = `
varying vec3 rock;
varying vec3 point;
${basinNoise}
void main() {
  vec2 p = vec2(point.x + .42 * point.z, point.y);
  float distanceFade = smoothstep(75., 315., length(cameraPosition - point));
  // Leave the near bank dark enough to read in front of the spire bases.
  distanceFade *= mix(.12, 1., smoothstep(32., 112., -point.z));
  float strata = haze(p * vec2(.74,.14));
  float grain = haze(p * vec2(3.4,1.5) + strata * 3.);
  float vein = smoothstep(.72,.94,grain) * smoothstep(.49,.83,strata);
  float mist = haze(p * vec2(.034,.091));
  float low = exp(-max(0.,point.y)*.038);
  vec3 face = rock * (.52 + .8*strata + .55*grain);
  face += vec3(1.,.47,.12) * vein * (.015 + 3.6 * rock.r) * (1. - .8*distanceFade);
  vec3 air = vec3(.052,.034,.033) + vec3(.5,.24,.07)*low*(.35+mist);
  vec3 lit = mix(face, air, distanceFade*(.5+.38*mist));
  gl_FragColor = vec4(lit,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function BasinRockMaterial() {
  return (
    <shaderMaterial vertexColors side={DoubleSide}
      vertexShader={vertexShader} fragmentShader={fragmentShader} />
  );
}
