import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Color, MathUtils } from "three";
import { materialLanguage } from "@/data/materials/nin9oneMaterialLanguage";

import { BasinCliffs } from "./BasinCliffs";

// Offset each crest in depth so the banks separate on approach.
const banks = [
  { z: -134, saddles: [150, 173], width: 280, gap: 24, height: 55, shade: "#49352e" },
  { z: -75, saddles: [119, 133], width: 205, gap: 29, height: 39, shade: "#291d1e" },
  { z: -23, saddles: [89, 94], width: 117, gap: 26, height: 21, shade: "#161118" },
  { z: 32, saddles: [54, 56], width: 76, gap: 19, height: 9, shade: "#0c0b10" },
];

function buildBanks() {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (const [layer, bank] of banks.entries()) {
    for (const side of [-1, 1]) {
      const base = new Color(bank.shade);
      const phase = 17 * side + layer * 5;
      for (let i = 0; i <= 160; i++) {
        const t = i / 160;
        const x = bank.gap + (bank.width - bank.gap) * t;
        const fold = Math.sin(i * 0.48 + phase);
        const cut = Math.sin(i * 37.25 + phase);
        // Stagger the low points in world space. The banks overlap again
        // as the visitor advances, closing the sightline without a camera cue.
        const offset = Math.abs(x - bank.saddles[side < 0 ? 0 : 1]);
        const relief = MathUtils.lerp(.16, 1, MathUtils.smoothstep(offset, 2, bank.width * .15));
        const crest = bank.height * relief * Math.min(1, t * 4.8) *
          (0.8 + 0.27 * Math.sin(i * 0.13 + phase) + 0.1 * fold + 0.06 * cut);
        const z = bank.z + bank.height * (0.22 * fold + 0.055 * cut);
        // The sun catches inward-facing shoulders. Let the light fall away
        // across several folds so the banks don't read as identical pleats.
        const facing = Math.max(0, Math.cos(i * 0.48 + phase));
        const exposure = 0.62 + 0.38 * Math.sin(i * 0.115 + phase);
        const shoulder = facing * facing * exposure * (1 - 0.65 * t);
        const n = positions.length / 3;
        for (const h of [0, 0.38, 1]) {
          positions.push(side * (x + h * crest * 0.24), h * crest - 0.6, z - h * h * crest);
          const light = (1.3 - h * 0.55) * (1.05 + 0.12 * cut + 0.17 * fold);
          const warmth = shoulder * h * (0.054 - 0.012 * layer);
          colors.push(
            base.r * light + warmth,
            base.g * light + warmth * 0.58,
            base.b * light + warmth * 0.31,
          );
        }
        if (i === 0) continue;
        for (const k of [n, n + 1]) {
          const face = [k - 3, k, k + 1, k + 1, k - 2, k - 3];
          indices.push(...(side === 1 ? face : face.reverse()));
        }
      }
    }
  }
  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    indices: new Uint16Array(indices),
  };
}

export function CitadelBasin() {
  const banks = useMemo(buildBanks, []);
  const far = useThree(state => state.camera.far);
  const skyUniforms = useMemo(() => ({
    backgroundColor: { value: new Color(materialLanguage.obsidianMatter.base) },
    farDistance: { value: far },
  }), [far]);
  return (
    <>
      <BasinCliffs />
      <mesh position={[0, 48, -235]}>
        <planeGeometry args={[940, 610]} />
        <shaderMaterial
          uniforms={skyUniforms}
          vertexShader={`
            varying vec2 p;
            varying vec2 skyUv;
            void main() {
              skyUv = uv;
              p = position.xy + vec2(0.,48.);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
            }`}
          fragmentShader={`
            varying vec2 p;
            varying vec2 skyUv;
            uniform vec3 backgroundColor;
            uniform float farDistance;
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
            void main() {
              vec2 q = p * vec2(.017,.048);
              float mist = .56*haze(q)+.28*haze(q*2.7)+.16*haze(q*7.3);
              float light = exp(-length((p-vec2(0.,38.))*vec2(.007,.013)));
              float rim = exp(-abs(p.y)*.021) * exp(-abs(p.x)*.004);
              vec3 sky = vec3(.003,.002,.004) +
                vec3(.62,.27,.071) * (light*light + .45*rim) * (.33+mist);
              gl_FragColor = vec4(sky,1.);
              #include <tonemapping_fragment>
              // Match the unlit clear colour before the top, sides or far
              // plane can cut through the sky during a high, off-axis look.
              float top = smoothstep(.79, .98, skyUv.y);
              float side = smoothstep(.40, .49, abs(skyUv.x - .5));
              float depth = 1.0 / (gl_FragCoord.w * farDistance);
              float fade = max(max(top, side), smoothstep(.88, .98, depth));
              gl_FragColor.rgb = mix(gl_FragColor.rgb, backgroundColor, fade);
              #include <colorspace_fragment>
            }`}
        />
      </mesh>
      <mesh>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[banks.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[banks.colors, 3]} />
          <bufferAttribute attach="index" args={[banks.indices, 1]} />
        </bufferGeometry>
        <meshBasicMaterial vertexColors fog={false} />
      </mesh>
    </>
  );
}
