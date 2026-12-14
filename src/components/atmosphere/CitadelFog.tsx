"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, CanvasTexture, FogExp2, type Points } from "three";
import { basinNoise } from "@/components/world/BasinRockMaterial";
import { materialLanguage } from "@/data/materials/nin9oneMaterialLanguage";

type HazePlane = {
  name: string;
  position: [number, number, number];
  size: [number, number];
  color: string;
  opacity: number;
};

const hazePlanes: HazePlane[] = [
  {
    name: "foreground-low-atmosphere",
    position: [0, 9, 5],
    size: [190, 36],
    color: materialLanguage.atmosphericMatter.lowHaze,
    opacity: 0.18,
  },
  {
    name: "mid-distance-atmosphere",
    position: [0, 25, -54],
    size: [275, 80],
    color: materialLanguage.atmosphericMatter.warmHaze,
    opacity: 0.3,
  },
  {
    name: "deep-distance-atmosphere",
    position: [0, 46, -122],
    size: [410, 126],
    color: materialLanguage.atmosphericMatter.deepHaze,
    opacity: 0.68,
  },
  {
    name: "horizon-uncertainty",
    position: [0, 29, -206],
    size: [560, 96],
    color: materialLanguage.atmosphericMatter.horizon,
    opacity: 0.78,
  },
  {
    name: "vertical-crown-fade",
    position: [0, 47, -20],
    size: [118, 88],
    color: materialLanguage.atmosphericMatter.fog,
    opacity: 0.38,
  },
];

function createHazeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  const radialGradient = context.createRadialGradient(128, 158, 20, 128, 158, 126);
  radialGradient.addColorStop(0, "rgba(255,255,255,0.82)");
  radialGradient.addColorStop(0.42, "rgba(255,255,255,0.42)");
  radialGradient.addColorStop(0.76, "rgba(255,255,255,0.13)");
  radialGradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = radialGradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const verticalFade = context.createLinearGradient(0, 0, 0, 256);
  verticalFade.addColorStop(0, "rgba(0,0,0,0)");
  verticalFade.addColorStop(0.22, "rgba(0,0,0,0.22)");
  verticalFade.addColorStop(0.68, "rgba(0,0,0,1)");
  verticalFade.addColorStop(1, "rgba(0,0,0,0.18)");

  context.globalCompositeOperation = "destination-in";
  context.fillStyle = verticalFade;
  context.fillRect(0, 0, canvas.width, canvas.height);

  return new CanvasTexture(canvas);
}

function HazeCurtains() {
  const hazeTexture = useMemo(() => {
    if (typeof document === "undefined") {
      return null;
    }

    return createHazeTexture();
  }, []);

  useEffect(() => {
    return () => {
      hazeTexture?.dispose();
    };
  }, [hazeTexture]);

  if (!hazeTexture) {
    return null;
  }

  return (
    <group>
      {hazePlanes.map((plane) => (
        <sprite key={plane.name} position={plane.position} scale={[plane.size[0], plane.size[1], 1]} renderOrder={-8}>
          <spriteMaterial
            map={hazeTexture}
            color={plane.color}
            transparent
            opacity={plane.opacity}
            depthWrite={false}
            fog={false}
          />
        </sprite>
      ))}
    </group>
  );
}

// Offset the two shores in depth so the nearer veil slips past first.
// The inner edge of every bank stays clear of the centre of Black Water.
const banks = [
  [-21, 15, 32, 4.1, .32],
  [24, 12, 39, 3.2, .36],
  [-52, -12, 65, 8, .21],
  [59, -34, 81, 9, .23],
  [-76, -89, 112, 16, .16],
  [81, -108, 120, 19, .18],
] as const;

const mistVertex = `
  varying vec2 v;
  varying vec3 point;
  void main() {
    v = uv;
    point = (modelMatrix * vec4(position,1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(point,1.);
  }
`;
const mistFragment = `
  ${basinNoise}
  uniform float drift, density;
  varying vec2 v;
  varying vec3 point;
  void main() {
    vec2 q = point.xy*vec2(.18,.71) + point.z*.33;
    float roll = haze(q+vec2(drift*.09,0.));
    float curl = haze(q*2.3 + vec2(-drift*.13,roll));
    float edge = smoothstep(0.,.24,min(v.x,1.-v.x));
    float height = v.y + .17*(.5-curl) + .25*(.5-roll);
    float air = (1.-smoothstep(.08,.77,height))*smoothstep(0.,.09,v.y);
    float fade = smoothstep(2.,14.,cameraPosition.z-point.z);
    gl_FragColor = vec4(vec3(.63,.43,.26), density*fade*edge*air*(.3+.7*roll));
  }
`;

function LowMistBanks({ motionEnabled }: MotionProps) {
  const materials = useMemo(() => {
    const drift = { value: 0 };
    return banks.map(bank => ({ drift, density: { value: bank[4] } }));
  }, []);
  useFrame((_, delta) => {
    if (motionEnabled) materials[0].drift.value += Math.min(delta, .08);
  });
  return (
    <group>
      {banks.map(([x,z,w,h],i) => (
        <mesh key={z} position={[x,h/2-.24,z]} renderOrder={2}>
          <planeGeometry args={[w,h]} />
          <shaderMaterial uniforms={materials[i]} vertexShader={mistVertex}
            fragmentShader={mistFragment} transparent depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
}

function createParticlePositions(count: number) {
  const positions = new Float32Array(count * 3);

  for (let index = 0; index < count; index += 1) {
    const seed = index * 16807;
    const distanceBand = index % 3;
    const depthCenter = distanceBand === 0 ? -52 : distanceBand === 1 ? -112 : -176;
    const depthRange = distanceBand === 0 ? 72 : distanceBand === 1 ? 92 : 118;
    const xRange = distanceBand === 0 ? 76 : distanceBand === 1 ? 118 : 170;

    const x = Math.sin(seed * 0.013) * xRange + Math.sin(seed * 0.037) * 18;
    const y = 2.5 + Math.abs(Math.sin(seed * 0.017)) * (distanceBand === 2 ? 52 : 38);
    const z = depthCenter + Math.sin(seed * 0.019) * depthRange;

    // Reuse a few existing particles along the banks, outside the path.
    if (index % 7 === 0) {
      positions[index * 3] = (index % 2 ? 1 : -1) * (6 + 22 * Math.abs(Math.sin(seed)));
      positions[index * 3 + 1] = .48 + 4.2 * Math.abs(Math.sin(seed * .37));
      positions[index * 3 + 2] = 10 + 12 * Math.cos(seed * .8);
      continue;
    }
    positions[index * 3] = x;
    positions[index * 3 + 1] = y;
    positions[index * 3 + 2] = z;
  }

  return positions;
}

type MotionProps = { motionEnabled: boolean };

function AmbientParticles({ motionEnabled }: MotionProps) {
  const pointsRef = useRef<Points>(null);
  const positions = useMemo(() => createParticlePositions(420), []);

  useFrame(({ clock }) => {
    if (!motionEnabled || !pointsRef.current) {
      return;
    }

    const elapsed = clock.getElapsedTime();
    pointsRef.current.position.x = Math.sin(elapsed * 0.08) * 1.15;
    pointsRef.current.position.y = Math.sin(elapsed * 0.05) * 0.35;
    pointsRef.current.rotation.y = Math.sin(elapsed * 0.035) * 0.045;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={materialLanguage.atmosphericMatter.particleGold}
        size={0.34}
        transparent
        opacity={0.22}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

export function CitadelFog({ motionEnabled }: MotionProps) {
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const previousFog = scene.fog;
    scene.fog = new FogExp2(materialLanguage.atmosphericMatter.fog, 0.0088);

    return () => {
      scene.fog = previousFog;
    };
  }, [scene]);

  return (
    <>
      <HazeCurtains />
      <LowMistBanks motionEnabled={motionEnabled} />
      <AmbientParticles motionEnabled={motionEnabled} />
    </>
  );
}
