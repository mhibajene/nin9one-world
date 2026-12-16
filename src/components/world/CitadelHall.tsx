import { crossingLight, HallCrossing, lightMote } from "./HallCrossing";
import { hallSeam } from "./HallSeam";
import { prepareHall } from "./prepareHall";
import { HallPools } from "./HallPools";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, type Group } from "three";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";
import { HallLight, HallPlinth, hallVertex, mineral } from "./HallLight";
import { HallRecess } from "./HallRecess";
import { HallVault } from "./HallVault";
import { Stone } from "./CitadelThreshold";
import { aisleWidth, hallBays as bays, hallCentre, hallEnd, hallHeight, hallLength } from "@/data/citadelHall";

const gold = palette.celestialGold;

// A broken highlight on the polished aisle without a second scene render.
const floorShader = `
varying vec2 v;
${mineral}
${hallSeam}
${crossingLight}
void main() {
  vec2 p = (v-.5)*vec2(${aisleWidth.toFixed(1)},${hallLength.toFixed(1)});
  float grain = stone(p*vec2(.9,.52));
  float crack = abs(noise2(p*.93+grain*2.)-.48);
  float vein = exp(-crack*105.)*smoothstep(.49,.76,grain);
  float x = abs(p.x+.22*(grain-.5));
  float light = .19 + .81*v.y;
  float solar = exp(-x*3.6)+.21*exp(-x*.94);
  float margin = exp(-abs(x-2.32)*7.);
  vec2 joint = abs(fract(p/vec2(1.5,3.)+.5)-.5);
  float seam = smoothstep(.0,.008,min(.5-joint.x,.5-joint.y));
  vec3 c = vec3(.012,.012,.016)*(.38+grain);
  c += vec3(1.,.51,.17)*(vein*.26+margin*.062);
  c += vec3(1.,.61,.29)*solar*light*(.13+grain*grain*.95);
  vec2 worldXZ = vec2(p.x, ${hallCentre.toFixed(1)} - p.y);
  c += vec3(1.,.62,.26)*crossingAt(worldXZ)*(.13+.61*grain*grain+.28*vein);
  c += mineralSeam(worldXZ, fwidth(p.y));
  gl_FragColor = vec4(c*(.48+.52*seam),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const haloShader = `
varying vec2 v;
void main() {
  vec2 p = (v-.5)*2.;
  float r = length(p);
  float a = atan(p.y,p.x);
  float rays = .78+.12*cos(41.*a)+.1*sin(83.*a);
  float shine = exp(-r*7.5)*rays + .25*exp(-abs(r-.31)*18.);
  shine += .6*exp(-abs(p.x)*160.)*exp(-abs(p.y)*3.);
  gl_FragColor = vec4(1.,.51,.16,shine*(1.-smoothstep(.7,1.,r)));
}`;

function HallBay({ z }: { z: number }) {
  return (
    <group position-z={z}>
      {[-1,1].map(side => (
        <group key={side} scale-x={side}>
          <Stone at={[12.8,16,0]} size={[1.6,32,2.2]} color={palette.obsidianMatter.low} />
          <Stone at={[12,18,0]} size={[0.035,15,0.22]} color={gold.trace} />
          <HallPlinth />
          <Stone at={[8,1.04,0]} size={[0.08,0.06,3.45]} color={gold.body} />
          <mesh position={[7.9,3,0]} scale={[0.07,1.2,0.07]}>
            <octahedronGeometry args={[1]} />
            <meshBasicMaterial color={gold.halo} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SolarWindow() {
  return (
    <group position={[0,29,hallEnd+1.5]}>
      <mesh position-z={0.3}>
        <planeGeometry args={[25,25]} />
        <shaderMaterial transparent blending={AdditiveBlending} depthWrite={false}
          vertexShader={hallVertex} fragmentShader={haloShader} />
      </mesh>
      {[1.16,1.26,3.58,3.87,4.02,5.1].map((r,i) => (
        <mesh key={r}>
          <ringGeometry args={[r,r+(i===3 ? 0.065 : 0.023),128]} />
          <meshBasicMaterial color={i%2 ? gold.halo : gold.trace} />
        </mesh>
      ))}
      <mesh>
        <circleGeometry args={[1.12,96]} />
        <meshBasicMaterial color="#ffdc96" />
      </mesh>
      {Array.from({length: 48},(_,i) => (
        <group key={i} rotation-z={i*Math.PI/24}>
          <Stone at={[0,3.88,0.05]} size={[0.026,i%12===0 ? 5.3 : i%3===0 ? 1.15 : 0.28,0.02]} color={gold.signalWarm} />
        </group>
      ))}
    </group>
  );
}

export function CitadelHall({ motionEnabled }: { motionEnabled: boolean }) {
  const hall = useRef<Group>(null);
  const pending = useRef<ReturnType<typeof prepareHall> | null>(null);
  const finished = useRef(false);
  useFrame(({camera, scene, gl}) => {
    if (!hall.current) return;
    hall.current.visible = camera.position.z < 3;
    if (finished.current) return;
    if (hall.current.visible) {
      // Fast entry always takes priority over speculative work.
      finished.current = true;
      pending.current = null;
    } else if (!pending.current) {
      // Leave the first exterior frame alone.
      pending.current = prepareHall(hall.current, scene, gl, camera);
    } else if (pending.current.next().done) {
      finished.current = true;
      pending.current = null;
    }
  });
  const dust = useMemo(() => {
    const positions = new Float32Array(1100*3);
    for (let i=0; i<positions.length; i+=3) {
      positions[i] = 10*Math.sin(i*11.18);
      positions[i+1] = 58*Math.abs(Math.sin(i*0.33));
      positions[i+2] = hallCentre+(hallLength/2-2)*Math.cos(i*0.891);
    }
    for (let i=0; i<48; i++) positions.set(lightMote(i),i*3);
    return positions;
  }, []);
  return (
    <group ref={hall}>
      <Stone at={[0,hallHeight/2,hallEnd]} size={[37,hallHeight,1]} color={palette.atmosphericMatter.warmHaze} />
      <Stone at={[0,hallHeight,hallCentre]} size={[37,1,hallLength]} />
      {[-1,1].map(side => (
        <group key={side} scale-x={side}>
          <Stone at={[18,hallHeight/2,hallCentre]} size={[1,hallHeight,hallLength]} />
          <Stone at={[2.28,0.09,hallCentre]} size={[0.025,0.01,hallLength]} color={gold.trace} />
          <pointLight position={[5,8,-82]} intensity={315} distance={52} color={gold.halo} />
        </group>
      ))}
      <HallPools motionEnabled={motionEnabled} />
      <Stone at={[0,-.04,hallCentre]} size={[aisleWidth,.22,hallLength]} />
      <mesh position={[0,0.08,hallCentre]} rotation-x={-Math.PI/2}>
        <planeGeometry args={[aisleWidth,hallLength]} />
        <shaderMaterial vertexShader={hallVertex} fragmentShader={floorShader} />
      </mesh>
      <group scale={[1.25,1.95,1]}>
        <HallVault bays={bays} />
        {bays.map(z => <HallBay key={z} z={z} />)}
      </group>
      <HallLight />
      <HallCrossing />
      <HallRecess />
      <SolarWindow />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust,3]} />
        </bufferGeometry>
        <pointsMaterial size={0.042} color={gold.signalWarm} opacity={0.55} transparent depthWrite={false} />
      </points>
    </group>
  );
}
