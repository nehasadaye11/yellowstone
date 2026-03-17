import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { Animal, EcosystemState } from '../hooks/useSimulation';

interface Props {
  state: EcosystemState;
  animals: Animal[];
}

const MAP_WIDTH = 60;
const MAP_HEIGHT = 40;

const pseudoRandom = (x: number, y: number) => {
  return Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
};

const riverDistance = (worldX: number, worldZ: number) => {
  const paramX = worldX + MAP_WIDTH / 2;
  const riverY = 20 + Math.sin(paramX * 0.1) * 3;
  const riverZ = riverY - MAP_HEIGHT / 2;
  return Math.abs(worldZ - riverZ);
};

export function Wolf({ animal, isPreview }: { animal?: Animal, isPreview?: boolean }) {
  const legFL = useRef<THREE.Group>(null);
  const legFR = useRef<THREE.Group>(null);
  const legBL = useRef<THREE.Group>(null);
  const legBR = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);

  useFrame((state) => {
    const speed = animal ? Math.hypot(animal.vx, animal.vy) : (isPreview ? 0.5 : 0);
    if (speed > 0.1) {
      const t = state.clock.elapsedTime * speed * 10;
      if (legFL.current) legFL.current.rotation.x = Math.sin(t) * 0.5;
      if (legBR.current) legBR.current.rotation.x = Math.sin(t) * 0.5;
      if (legFR.current) legFR.current.rotation.x = Math.sin(t + Math.PI) * 0.5;
      if (legBL.current) legBL.current.rotation.x = Math.sin(t + Math.PI) * 0.5;
    } else {
      if (legFL.current) legFL.current.rotation.x = 0;
      if (legBR.current) legBR.current.rotation.x = 0;
      if (legFR.current) legFR.current.rotation.x = 0;
      if (legBL.current) legBL.current.rotation.x = 0;
    }

    if (head.current) {
      if (animal?.state === 'hunting') {
        head.current.rotation.x = 0.3; // lowered head
      } else {
        head.current.rotation.x = 0;
      }
    }
  });

  return (
    <group position={isPreview ? [0, -0.4, 0] : [0, 0, 0]} scale={1.3}>
      {/* Body */}
      <mesh position={[0, 0.4, 0]} castShadow><boxGeometry args={[0.3, 0.4, 0.8]} /><meshStandardMaterial color="#1f2937" roughness={0.9} /></mesh>
      {/* Head Group */}
      <group ref={head} position={[0, 0.6, 0.45]}>
        <mesh castShadow><boxGeometry args={[0.25, 0.25, 0.25]} /><meshStandardMaterial color="#1f2937" /></mesh>
        <mesh position={[0, -0.05, 0.15]} castShadow><boxGeometry args={[0.12, 0.12, 0.2]} /><meshStandardMaterial color="#111827" /></mesh>
        <mesh position={[-0.08, 0.15, -0.05]} castShadow><boxGeometry args={[0.05, 0.15, 0.05]} /><meshStandardMaterial color="#111827" /></mesh>
        <mesh position={[0.08, 0.15, -0.05]} castShadow><boxGeometry args={[0.05, 0.15, 0.05]} /><meshStandardMaterial color="#111827" /></mesh>
      </group>
      {/* Tail */}
      <mesh position={[0, 0.4, -0.45]} rotation={[-0.5, 0, 0]} castShadow><boxGeometry args={[0.08, 0.08, 0.35]} /><meshStandardMaterial color="#111827" /></mesh>
      {/* Legs */}
      <group ref={legFL} position={[-0.1, 0.4, 0.3]}>
        <mesh position={[0, -0.2, 0]} castShadow><boxGeometry args={[0.08, 0.4, 0.08]} /><meshStandardMaterial color="#111827" /></mesh>
      </group>
      <group ref={legFR} position={[0.1, 0.4, 0.3]}>
        <mesh position={[0, -0.2, 0]} castShadow><boxGeometry args={[0.08, 0.4, 0.08]} /><meshStandardMaterial color="#111827" /></mesh>
      </group>
      <group ref={legBL} position={[-0.1, 0.4, -0.3]}>
        <mesh position={[0, -0.2, 0]} castShadow><boxGeometry args={[0.08, 0.4, 0.08]} /><meshStandardMaterial color="#111827" /></mesh>
      </group>
      <group ref={legBR} position={[0.1, 0.4, -0.3]}>
        <mesh position={[0, -0.2, 0]} castShadow><boxGeometry args={[0.08, 0.4, 0.08]} /><meshStandardMaterial color="#111827" /></mesh>
      </group>
      
      {/* State Indicator */}
      {animal?.state === 'hunting' && (
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      )}
    </group>
  );
}

export function Elk({ animal, isPreview }: { animal?: Animal, isPreview?: boolean }) {
  const legFL = useRef<THREE.Group>(null);
  const legFR = useRef<THREE.Group>(null);
  const legBL = useRef<THREE.Group>(null);
  const legBR = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);

  useFrame((state) => {
    const speed = animal ? Math.hypot(animal.vx, animal.vy) : (isPreview ? 0.3 : 0);
    if (speed > 0.1) {
      const t = state.clock.elapsedTime * speed * 8;
      if (legFL.current) legFL.current.rotation.x = Math.sin(t) * 0.6;
      if (legBR.current) legBR.current.rotation.x = Math.sin(t) * 0.6;
      if (legFR.current) legFR.current.rotation.x = Math.sin(t + Math.PI) * 0.6;
      if (legBL.current) legBL.current.rotation.x = Math.sin(t + Math.PI) * 0.6;
    } else {
      if (legFL.current) legFL.current.rotation.x = 0;
      if (legBR.current) legBR.current.rotation.x = 0;
      if (legFR.current) legFR.current.rotation.x = 0;
      if (legBL.current) legBL.current.rotation.x = 0;
    }

    if (head.current) {
      if (animal?.state === 'grazing') {
        head.current.rotation.x = 0.8; // head down
      } else if (animal?.state === 'fleeing') {
        head.current.rotation.x = -0.2; // head up
      } else {
        head.current.rotation.x = 0;
      }
    }
  });

  return (
    <group position={isPreview ? [0, -0.7, 0] : [0, 0, 0]}>
      {/* Body */}
      <mesh position={[0, 0.7, 0]} castShadow><boxGeometry args={[0.5, 0.6, 1.1]} /><meshStandardMaterial color="#8b5a2b" roughness={0.8} /></mesh>
      
      {/* Head/Neck Group */}
      <group ref={head} position={[0, 0.9, 0.45]}>
        <mesh position={[0, 0.2, 0.1]} rotation={[0.3, 0, 0]} castShadow><boxGeometry args={[0.2, 0.5, 0.2]} /><meshStandardMaterial color="#704214" /></mesh>
        <mesh position={[0, 0.5, 0.25]} castShadow><boxGeometry args={[0.2, 0.2, 0.35]} /><meshStandardMaterial color="#8b5a2b" /></mesh>
        {/* Antlers */}
        <mesh position={[-0.15, 0.7, 0.15]} rotation={[0.2, 0, 0.3]} castShadow><boxGeometry args={[0.04, 0.6, 0.04]} /><meshStandardMaterial color="#d2b48c" /></mesh>
        <mesh position={[0.15, 0.7, 0.15]} rotation={[0.2, 0, -0.3]} castShadow><boxGeometry args={[0.04, 0.6, 0.04]} /><meshStandardMaterial color="#d2b48c" /></mesh>
        <mesh position={[-0.25, 0.8, 0.15]} rotation={[0.4, 0, 0.5]} castShadow><boxGeometry args={[0.03, 0.3, 0.03]} /><meshStandardMaterial color="#d2b48c" /></mesh>
        <mesh position={[0.25, 0.8, 0.15]} rotation={[0.4, 0, -0.5]} castShadow><boxGeometry args={[0.03, 0.3, 0.03]} /><meshStandardMaterial color="#d2b48c" /></mesh>
      </group>

      {/* Legs */}
      <group ref={legFL} position={[-0.15, 0.7, 0.4]}>
        <mesh position={[0, -0.35, 0]} castShadow><boxGeometry args={[0.08, 0.7, 0.08]} /><meshStandardMaterial color="#5c4033" /></mesh>
      </group>
      <group ref={legFR} position={[0.15, 0.7, 0.4]}>
        <mesh position={[0, -0.35, 0]} castShadow><boxGeometry args={[0.08, 0.7, 0.08]} /><meshStandardMaterial color="#5c4033" /></mesh>
      </group>
      <group ref={legBL} position={[-0.15, 0.7, -0.4]}>
        <mesh position={[0, -0.35, 0]} castShadow><boxGeometry args={[0.08, 0.7, 0.08]} /><meshStandardMaterial color="#5c4033" /></mesh>
      </group>
      <group ref={legBR} position={[0.15, 0.7, -0.4]}>
        <mesh position={[0, -0.35, 0]} castShadow><boxGeometry args={[0.08, 0.7, 0.08]} /><meshStandardMaterial color="#5c4033" /></mesh>
      </group>

      {/* State Indicator */}
      {animal?.state === 'fleeing' && (
        <mesh position={[0, 2.0, 0]}>
          <coneGeometry args={[0.1, 0.3, 4]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      )}
    </group>
  );
}

export function Beaver({ animal, isPreview }: { animal?: Animal, isPreview?: boolean }) {
  const tail = useRef<THREE.Group>(null);

  useFrame((state) => {
    const speed = animal ? Math.hypot(animal.vx, animal.vy) : (isPreview ? 0.2 : 0);
    if (speed > 0.1) {
      const t = state.clock.elapsedTime * speed * 15;
      if (tail.current) tail.current.rotation.x = Math.sin(t) * 0.2;
    } else {
      if (tail.current) tail.current.rotation.x = 0;
    }
  });

  return (
    <group position={isPreview ? [0, -0.15, 0] : [0, 0, 0]}>
      {/* Body */}
      <mesh position={[0, 0.15, 0]} castShadow><boxGeometry args={[0.3, 0.2, 0.5]} /><meshStandardMaterial color="#5c4033" roughness={0.9} /></mesh>
      {/* Head */}
      <mesh position={[0, 0.2, 0.3]} castShadow><boxGeometry args={[0.15, 0.15, 0.15]} /><meshStandardMaterial color="#4a3020" /></mesh>
      {/* Tail */}
      <group ref={tail} position={[0, 0.1, -0.25]}>
        <mesh position={[0, -0.05, -0.1]} castShadow><boxGeometry args={[0.2, 0.04, 0.25]} /><meshStandardMaterial color="#2a1b12" /></mesh>
      </group>
    </group>
  );
}

export function Coyote({ animal, isPreview }: { animal?: Animal, isPreview?: boolean }) {
  const legFL = useRef<THREE.Group>(null);
  const legFR = useRef<THREE.Group>(null);
  const legBL = useRef<THREE.Group>(null);
  const legBR = useRef<THREE.Group>(null);

  useFrame((state) => {
    const speed = animal ? Math.hypot(animal.vx, animal.vy) : (isPreview ? 0.4 : 0);
    if (speed > 0.1) {
      const t = state.clock.elapsedTime * speed * 12;
      if (legFL.current) legFL.current.rotation.x = Math.sin(t) * 0.5;
      if (legBR.current) legBR.current.rotation.x = Math.sin(t) * 0.5;
      if (legFR.current) legFR.current.rotation.x = Math.sin(t + Math.PI) * 0.5;
      if (legBL.current) legBL.current.rotation.x = Math.sin(t + Math.PI) * 0.5;
    } else {
      if (legFL.current) legFL.current.rotation.x = 0;
      if (legBR.current) legBR.current.rotation.x = 0;
      if (legFR.current) legFR.current.rotation.x = 0;
      if (legBL.current) legBL.current.rotation.x = 0;
    }
  });

  return (
    <group position={isPreview ? [0, -0.3, 0] : [0, 0, 0]}>
      {/* Body */}
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.25, 0.3, 0.6]} /><meshStandardMaterial color="#c2a57f" roughness={0.9} /></mesh>
      {/* Head */}
      <mesh position={[0, 0.45, 0.35]} castShadow><boxGeometry args={[0.2, 0.2, 0.2]} /><meshStandardMaterial color="#c2a57f" /></mesh>
      {/* Snout */}
      <mesh position={[0, 0.4, 0.45]} castShadow><boxGeometry args={[0.1, 0.1, 0.15]} /><meshStandardMaterial color="#8a7356" /></mesh>
      {/* Ears */}
      <mesh position={[-0.08, 0.55, 0.3]} castShadow><boxGeometry args={[0.04, 0.12, 0.04]} /><meshStandardMaterial color="#8a7356" /></mesh>
      <mesh position={[0.08, 0.55, 0.3]} castShadow><boxGeometry args={[0.04, 0.12, 0.04]} /><meshStandardMaterial color="#8a7356" /></mesh>
      {/* Tail */}
      <mesh position={[0, 0.3, -0.35]} rotation={[-0.3, 0, 0]} castShadow><boxGeometry args={[0.06, 0.06, 0.25]} /><meshStandardMaterial color="#8a7356" /></mesh>
      {/* Legs */}
      <group ref={legFL} position={[-0.08, 0.3, 0.2]}>
        <mesh position={[0, -0.15, 0]} castShadow><boxGeometry args={[0.06, 0.3, 0.06]} /><meshStandardMaterial color="#8a7356" /></mesh>
      </group>
      <group ref={legFR} position={[0.08, 0.3, 0.2]}>
        <mesh position={[0, -0.15, 0]} castShadow><boxGeometry args={[0.06, 0.3, 0.06]} /><meshStandardMaterial color="#8a7356" /></mesh>
      </group>
      <group ref={legBL} position={[-0.08, 0.3, -0.2]}>
        <mesh position={[0, -0.15, 0]} castShadow><boxGeometry args={[0.06, 0.3, 0.06]} /><meshStandardMaterial color="#8a7356" /></mesh>
      </group>
      <group ref={legBR} position={[0.08, 0.3, -0.2]}>
        <mesh position={[0, -0.15, 0]} castShadow><boxGeometry args={[0.06, 0.3, 0.06]} /><meshStandardMaterial color="#8a7356" /></mesh>
      </group>
    </group>
  );
}

export function Bird({ animal, isPreview }: { animal?: Animal, isPreview?: boolean }) {
  const leftWing = useRef<THREE.Mesh>(null);
  const rightWing = useRef<THREE.Mesh>(null);
  const birdGroup = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // Wings flap
    if (leftWing.current && rightWing.current) {
      leftWing.current.rotation.y = Math.sin(t * 10) * 0.5;
      rightWing.current.rotation.y = -Math.sin(t * 10) * 0.5;
    }

    // Simple flying motion (bobbing)
    if (birdGroup.current) {
      if (isPreview) {
        birdGroup.current.position.y = Math.sin(t * 5) * 0.2;
        birdGroup.current.rotation.y = Math.sin(t * 2) * 0.5;
      } else {
        // Randomize height slightly based on animal id to make them fly at different heights
        const heightOffset = animal ? (animal.id.charCodeAt(0) % 5) : 0;
        birdGroup.current.position.y = 8 + heightOffset + Math.sin(t * 5 + heightOffset) * 1;
      }
    }
  });

  return (
    <group ref={birdGroup} scale={0.4}>
      {/* Body (smooth sphere) */}
      <mesh castShadow>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial color={0xffaa00} />
      </mesh>

      {/* Left Wing */}
      <mesh ref={leftWing} position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <coneGeometry args={[0.3, 0.8, 8]} />
        <meshStandardMaterial color={0xffaa00} />
      </mesh>

      {/* Right Wing */}
      <mesh ref={rightWing} position={[0.4, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <coneGeometry args={[0.3, 0.8, 8]} />
        <meshStandardMaterial color={0xffaa00} />
      </mesh>
    </group>
  );
}

export function TreePreview() {
  return (
    <group position={[0, -1, 0]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 1]} />
        <meshStandardMaterial color="#8b4513" />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <coneGeometry args={[1, 2, 5]} />
        <meshStandardMaterial color="#228b22" />
      </mesh>
    </group>
  );
}

export function RiverPreview() {
  return (
    <group position={[0, -0.2, 0]}>
      <mesh receiveShadow>
        <boxGeometry args={[4, 0.2, 2]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.1} metalness={0.6} />
      </mesh>
    </group>
  );
}

function AnimalMesh({ animal }: { animal: Animal }) {
  const meshRef = useRef<THREE.Group>(null);
  const worldX = animal.x - MAP_WIDTH / 2;
  const worldZ = animal.y - MAP_HEIGHT / 2;

  useFrame(() => {
    if (meshRef.current) {
      // Slightly smoother follow to reduce jitter
      meshRef.current.position.lerp(new THREE.Vector3(worldX, 0, worldZ), 0.12);
      if (animal.vx !== 0 || animal.vy !== 0) {
        const angle = Math.atan2(animal.vx, animal.vy);
        const currentRotation = meshRef.current.rotation.y;
        let diff = angle - currentRotation;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        meshRef.current.rotation.y += diff * 0.12;
      }
    }
  });

  return (
    <group ref={meshRef} position={[worldX, 0, worldZ]}>
      {animal.type === 'wolf' && <Wolf animal={animal} />}
      {animal.type === 'elk' && <Elk animal={animal} />}
      {animal.type === 'beaver' && <Beaver animal={animal} />}
      {animal.type === 'coyote' && <Coyote animal={animal} />}
      {animal.type === 'bird' && <Bird animal={animal} />}
    </group>
  );
}

function EnvironmentMap({ state }: { state: EcosystemState }) {
  const trees = useMemo(() => {
    const t = [];
    for (let x = -200; x < 260; x += 3) {
      for (let y = -200; y < 240; y += 3) {
        const riverY = 20 + Math.sin(x * 0.1) * 3;
        const distToRiver = Math.abs(y - riverY);
        const rand = pseudoRandom(x, y);
        // Fixed number of trees, but never inside the river channel
        if (distToRiver > 10 && rand < 0.15) {
          t.push({ x: x - MAP_WIDTH / 2, z: y - MAP_HEIGHT / 2, rand });
        }
      }
    }
    return t;
  }, []);

  // Trees are a fixed baseline forest; vegetation is shown mainly via ground plants/grass
  const visibleTrees = trees;

  const riverSegments = useMemo(() => {
    const segments = [];
    for (let x = -200; x < 260; x += 0.5) {
      const riverY = 20 + Math.sin(x * 0.1) * 3;
      segments.push({ x: x - MAP_WIDTH / 2, z: riverY - MAP_HEIGHT / 2 });
    }
    return segments;
  }, []);

  const beaverDams = useMemo(() => {
    if (state.beavers <= 0) return [];
    // Just 1 dam
    const damX = 12 % MAP_WIDTH;
    const damY = 20 + Math.sin(damX * 0.1) * 3;
    return [{ x: damX - MAP_WIDTH / 2, z: damY - MAP_HEIGHT / 2 }];
  }, [state.beavers]);

  const details = useMemo(() => {
    const d = [];
    for (let i = 0; i < 1500; i++) {
      const x = (Math.random() - 0.5) * 400;
      const z = (Math.random() - 0.5) * 400;
      const type = Math.random() > 0.7 ? 'rock' : 'flower';
      d.push({ x, z, type });
    }
    return d;
  }, []);

  return (
    <group>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.1, 0]}>
        <planeGeometry args={[1000, 1000]} />
        {/* Ground tint becomes visibly greener as vegetation increases */}
        <meshStandardMaterial
          color={state.vegetation < 30 ? "#86efac" : state.vegetation < 70 ? "#22c55e" : "#16a34a"}
          roughness={1}
        />
      </mesh>

      {/* Details (Flowers & Rocks) */}
      {details.map((detail, i) => {
        // Focus flowers near the riverbank and tie them to vegetation/wetlands
        if (detail.type === 'flower') {
          const dist = riverDistance(detail.x, detail.z);
          const nearBank = dist < 20;
          const vegFactor = state.vegetation;     // 0–100
          const wetFactor = state.wetlands;       // 0–100

          // Make vegetation change very visible:
          // - near river: density ramps up quickly as veg/wetlands rise
          // - away from river: much sparser at low veg, fills in later
          const nearThreshold = Math.min(95, vegFactor * 1.2 + wetFactor * 0.7);
          const farThreshold = Math.max(5, vegFactor * 0.5);
          const threshold = nearBank ? nearThreshold : farThreshold;

          if ((i % 100) > threshold) return null;
        }
        
        return (
          <mesh key={`detail-${i}`} position={[detail.x, 0.05, detail.z]} castShadow receiveShadow>
            {detail.type === 'flower' ? (
              <>
                <cylinderGeometry args={[0.05, 0.05, 0.25, 6]} />
                <meshStandardMaterial color={['#22c55e', '#16a34a', '#15803d', '#4ade80'][i % 4]} />
              </>
            ) : (
              <>
                <dodecahedronGeometry args={[0.2]} />
                <meshStandardMaterial color="#9ca3af" roughness={0.9} />
              </>
            )}
          </mesh>
        );
      })}

      {/* River */}
      {riverSegments.map((seg, i) => {
        const riverWidth = Math.max(8, 4 + ((100 - state.riverStability) / 100) * 8); // Widens as stability drops, stops narrowing at 8
        const riverColor = state.wolves === 0 ? "#64748b" : "#0ea5e9"; // Dull when wolves are exterminated
        return (
          <mesh key={i} position={[seg.x, -0.05, seg.z]} receiveShadow>
            <boxGeometry args={[0.6, 0.2, riverWidth]} />
            <meshStandardMaterial color={riverColor} roughness={0.1} metalness={0.6} />
          </mesh>
        );
      })}

      {/* Trees */}
      {visibleTrees.map((tree, i) => (
        <group key={i} position={[tree.x, 0, tree.z]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 1]} />
            <meshStandardMaterial color="#8b4513" />
          </mesh>
          <mesh position={[0, 1.5, 0]} castShadow>
            <coneGeometry args={[1, 2, 5]} />
            <meshStandardMaterial color="#228b22" />
          </mesh>
        </group>
      ))}

      {/* Beaver Dams */}
      {beaverDams.map((dam, i) => (
        <group key={i}>
          {/* Dam structure pinned to the riverbank */}
          <mesh position={[dam.x, 0.2, dam.z]} castShadow>
            <boxGeometry args={[2, 0.5, 2]} />
            <meshStandardMaterial color="#8b4513" roughness={0.9} />
          </mesh>

          {/* Wetlands around the dam, expanding with state.wetlands */}
          {Array.from({ length: Math.max(1, Math.round(state.wetlands / 20)) }).map((_, wi) => {
            const angle = (wi / 6) * Math.PI * 2;
            const radius = 2 + wi * 0.8;
            const wx = dam.x + Math.cos(angle) * radius;
            const wz = dam.z + Math.sin(angle) * radius;
            return (
              <mesh key={`wet-${wi}`} position={[wx, 0, wz]} receiveShadow>
                <cylinderGeometry args={[1.2, 1.2, 0.05, 16]} />
                <meshStandardMaterial color="#38bdf8" opacity={0.6} transparent roughness={0.2} metalness={0.4} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

export function SimulationCanvas({ state, animals }: Props) {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas shadows camera={{ position: [0, 15, 20], fov: 40 }}>
        <Sky sunPosition={[100, 20, 100]} turbidity={0.1} rayleigh={0.5} />
        <ambientLight intensity={0.7} />
        <directionalLight
          castShadow
          position={[10, 20, 10]}
          intensity={1.5}
          shadow-mapSize={[2048, 2048]}
        >
          <orthographicCamera attach="shadow-camera" args={[-30, 30, 30, -30]} />
        </directionalLight>

        <EnvironmentMap state={state} />

        {animals.map(animal => (
          <AnimalMesh key={animal.id} animal={animal} />
        ))}

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2 - 0.1}
          minDistance={5}
          maxDistance={40}
        />
      </Canvas>
    </div>
  );
}
