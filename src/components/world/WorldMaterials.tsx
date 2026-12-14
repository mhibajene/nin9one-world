"use client";

import { useMemo, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BackSide,
  type MeshStandardMaterial,
} from "three";
import { materialLanguage } from "@/data/materials/nin9oneMaterialLanguage";

type MatterMaterialProps = {
  color?: string;
  roughness?: number;
  metalness?: number;
  flatShading?: boolean;
  transparent?: boolean;
  opacity?: number;
  depthWrite?: boolean;
};

type GlowMaterialProps = {
  color?: string;
  opacity?: number;
};

type BlackWaterMaterialProps = {
  materialRef?: Ref<MeshStandardMaterial>;
  motionEnabled?: boolean;
};

export function ObsidianMatterMaterial({
  color = materialLanguage.obsidianMatter.mid,
  roughness = materialLanguage.obsidianMatter.roughness,
  metalness = materialLanguage.obsidianMatter.metalness,
  flatShading = true,
  transparent,
  opacity,
  depthWrite,
}: MatterMaterialProps) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      flatShading={flatShading}
      emissive={materialLanguage.obsidianMatter.warmEmissive}
      emissiveIntensity={0.03}
      transparent={transparent}
      opacity={opacity}
      depthWrite={depthWrite}
    />
  );
}

export function WeatheredRemnantMaterial({
  color = materialLanguage.weatheredRemnants.near,
  roughness = materialLanguage.weatheredRemnants.roughness,
  metalness = materialLanguage.weatheredRemnants.metalness,
  transparent,
  opacity,
  depthWrite,
}: MatterMaterialProps) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      transparent={transparent}
      opacity={opacity}
      depthWrite={depthWrite}
    />
  );
}

export function BlackWaterMaterial({
  materialRef,
  motionEnabled = false,
}: BlackWaterMaterialProps = {}) {
  const tide = useMemo(() => ({ value: 0 }), []);
  useFrame(({ clock }) => {
    tide.value = motionEnabled ? clock.elapsedTime : 0;
  });

  return (
    <meshStandardMaterial
      ref={materialRef}
      onBeforeCompile={(shader) => {
        shader.uniforms.tide = tide;
        shader.vertexShader = "varying vec2 waterPoint;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nwaterPoint = position.xy;",
        );
        // Tilt the existing specular response, preserving a still centre.
        shader.fragmentShader = "varying vec2 waterPoint; uniform float tide;\n" +
          shader.fragmentShader.replace("#include <normal_fragment_maps>", `
            #include <normal_fragment_maps>
            vec2 p = waterPoint;
            float edge = smoothstep(0.45, 4.0, abs(p.x));
            float fade = 1.0 - smoothstep(0.35, 1.8, fwidth(p.y));
            float swell = sin(p.y * 1.9 + tide * 0.54 + sin(p.x * 0.8));
            float ripple = sin(p.y * 4.7 - tide * 0.73 + 1.6 * swell + p.x * 0.55);
            vec3 slope = vec3(0.008 * ripple, 0., 0.012 * swell + 0.006 * ripple);
            normal = normalize(normal + mat3(viewMatrix) * slope * edge * fade);
          `);
      }}
      color={materialLanguage.blackWater.surface}
      roughness={materialLanguage.blackWater.roughness}
      metalness={materialLanguage.blackWater.metalness}
      transparent
      opacity={1}
    />
  );
}

export function CelestialGoldMaterial({ color = materialLanguage.celestialGold.core, opacity = 0.48 }: GlowMaterialProps) {
  return <meshBasicMaterial color={color} transparent opacity={opacity} fog={false} />;
}

export function CelestialGoldRimMaterial({ opacity = 0.08 }: GlowMaterialProps) {
  return (
    <meshBasicMaterial
      color={materialLanguage.obsidianMatter.rimGold}
      transparent
      opacity={opacity}
      side={BackSide}
      depthWrite={false}
      blending={AdditiveBlending}
      fog={false}
    />
  );
}
