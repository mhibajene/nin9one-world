import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, type Group } from "three";
import { materialLanguage as palette } from "@/data/materials/nin9oneMaterialLanguage";
import { Stone } from "./CitadelThreshold";

const gold = palette.celestialGold;
const bays = [-10,-16,-22,-28,-34,-40];
const vertexShader = `
varying vec2 v;
void main() {
  v = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;

// A broken highlight on the polished aisle without a second scene render.
const floorShader = `
varying vec2 v;
float grain(vec2 p) {
  return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);
}
void main() {
  vec2 p = (v-.5)*vec2(30.,40.);
  float n = grain(floor(p*vec2(37.,112.)));
  float ripple = grain(floor(p*vec2(1.8,78.)));
  float x = abs(p.x + (ripple-.5)*.43);
  float falloff = pow(v.y,1.6);
  float streak = exp(-x*2.3) + .32*exp(-x*.52);
  float edge = exp(-abs(x-7.6)*1.5);
  vec2 joint = abs(fract(p/vec2(4.,3.)+.5)-.5);
  float seam = smoothstep(.001,.005,min(.5-joint.x,.5-joint.y));
  vec3 c = vec3(.009,.007,.009) * (.3+n*.65);
  c += vec3(1.,.47,.105) * (falloff*streak+.11*edge)*(.04+n*n*.75)*(.27+ripple);
  gl_FragColor = vec4(c*(.24+.76*seam),1.);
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
  float shine = exp(-r*5.)*rays + .25*exp(-abs(r-.31)*18.);
  shine += .6*exp(-abs(p.x)*160.)*exp(-abs(p.y)*3.);
  gl_FragColor = vec4(1.,.51,.16,shine*(1.-smoothstep(.7,1.,r)));
}`;

function HallBay({ z }: { z: number }) {
  return (
    <group position-z={z}>
      {[-1,1].map(side => (
        <group key={side} scale-x={side}>
          <mesh position={[9,10,0]} rotation={[0,0.38,0.09]}>
            <cylinderGeometry args={[0.7,1.85,21,6]} />
            <meshStandardMaterial color="#30242a" flatShading metalness={0.48} roughness={0.48} />
          </mesh>
          <Stone at={[8.4,9,0.9]} size={[0.035,18,0.04]} tilt={0.09} color={gold.trace} />
          <Stone at={[5.1,13,0]} size={[1.12,20,1.7]} tilt={0.46} color={palette.obsidianMatter.low} />
          <Stone at={[4.54,12.8,0.86]} size={[0.055,20,0.05]} tilt={0.46} color={gold.signalMuted} />
          <Stone at={[10,0.5,0]} size={[4.7,1,3.5]} />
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
    <group position={[0,6,-45]}>
      <mesh position-z={0.3}>
        <planeGeometry args={[25,25]} />
        <shaderMaterial transparent blending={AdditiveBlending} depthWrite={false}
          vertexShader={vertexShader} fragmentShader={haloShader} />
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

export function CitadelHall() {
  const hall = useRef<Group>(null);
  useFrame(({camera}) => {
    if (hall.current) hall.current.visible = camera.position.z < 3;
  });
  const dust = useMemo(() => {
    const positions = new Float32Array(1100*3);
    for (let i=0; i<positions.length; i+=3) {
      positions[i] = 10*Math.sin(i*11.18);
      positions[i+1] = 15*Math.abs(Math.sin(i*0.33));
      positions[i+2] = -27+18*Math.cos(i*0.891);
    }
    return positions;
  }, []);
  return (
    <group ref={hall}>
      <Stone at={[0,11,-47]} size={[31,24,1]} color={palette.atmosphericMatter.warmHaze} />
      <Stone at={[0,23,-27]} size={[31,1,40]} />
      {[-1,1].map(side => (
        <group key={side} scale-x={side}>
          <Stone at={[14,11,-27]} size={[1,24,40]} />
          <Stone at={[2.28,0.09,-27]} size={[0.025,0.01,38]} color={gold.trace} />
          <Stone at={[2.42,0.09,-27]} size={[0.012,0.01,38]} color={gold.signalWarm} />
          <pointLight position={[5,6,-30]} intensity={360} distance={29} color={gold.halo} />
        </group>
      ))}
      <mesh position={[0,0.08,-28]} rotation-x={-Math.PI/2}>
        <planeGeometry args={[30,40]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={floorShader} />
      </mesh>
      {bays.map(z => <HallBay key={z} z={z} />)}
      <SolarWindow />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust,3]} />
        </bufferGeometry>
        <pointsMaterial size={0.029} color={gold.signalWarm} opacity={0.55} transparent depthWrite={false} />
      </points>
    </group>
  );
}
