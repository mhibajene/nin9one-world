import { BackSide, Color } from "three";
import { materialLanguage } from "@/data/materials/nin9oneMaterialLanguage";
import { basinNoise } from "./BasinRockMaterial";

// A camera-centred cap at far depth. Only rotation changes the sightline.
// World direction keeps the wisps continuous across the zenith and UV seam.
const vertexShader = `
varying vec3 direction;
void main() {
  direction = position;
  vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
  gl_Position = clip.xyww;
}`;

const uniforms = {
  backgroundColor: { value: new Color(materialLanguage.obsidianMatter.base) },
};

const fragmentShader = `
varying vec3 direction;
uniform vec3 backgroundColor;
${basinNoise}
void main() {
  vec3 ray = normalize(direction);
  vec2 p = ray.xz;
  vec2 q = mat2(.8, .6, -.6, .8) * p;
  float drift = haze(q * 3.8 + 7.);
  float fold = haze(q * 10. + 2. * drift);
  float fibre = haze(q * vec2(18., 67.) + 3. * fold);
  float arc = q.y + .38 * q.x * q.x + .23 * (drift - .5) + .054 * (fold - .5);
  float veil = exp(-abs(arc + .06) * 11.) * (.24 + fold + .36 * fibre);
  float filament = arc + .066 + .009 * fibre;
  float thread = exp(-abs(filament) * 64.) * fold;
  float strands = exp(-abs(filament - .042 * drift) * 165.)
    + .55 * exp(-abs(filament + .08 * fold) * 120.);
  vec3 light = vec3(.009,.009,.019) * drift +
    vec3(.022,.014,.008) * veil + vec3(.038,.022,.009) * thread +
    vec3(.027,.018,.011) * strands * fibre * fibre;
  // Above the backdrop's highest sightline, fade from the exact clear colour.
  gl_FragColor = vec4(backgroundColor + light * smoothstep(.84,.97,ray.y), 1.);
  #include <colorspace_fragment>
}`;

export function UpperAtmosphere() {
  return (
    <mesh frustumCulled={false} renderOrder={1}>
      <sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, 0, 0.63]} />
      <shaderMaterial side={BackSide} depthWrite={false} uniforms={uniforms}
        vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}
