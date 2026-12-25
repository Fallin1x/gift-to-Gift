import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Sparkles, ContactShadows, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// Hit points captured by clicking the THREE ORIGINAL stockings in the uploaded GLB.
// Coordinates are world-space points from the user's Console output.
const STOCKING_HITS = [
  { id: 1, x: -1.891, y: 1.809, z:  0.694 },
  { id: 2, x: -1.891, y: 1.795, z:  0.003 },
  { id: 3, x: -1.891, y: 1.790, z: -0.564 },
];

function findStocking(point) {
  // The model is static; camera orbiting does not change these world-space hit locations.
  // Allow some tolerance so tapping anywhere on each knitted stocking still works.
  const candidates = STOCKING_HITS.map((s) => ({
    ...s,
    dx: Math.abs(point.x - s.x),
    dy: Math.abs(point.y - s.y),
    dz: Math.abs(point.z - s.z),
  })).filter((s) => s.dx < 0.38 && s.dy < 0.43 && s.dz < 0.36);

  if (!candidates.length) return null;
  candidates.sort((a, b) => {
    const da = (a.dx / 0.38) ** 2 + (a.dy / 0.43) ** 2 + (a.dz / 0.36) ** 2;
    const db = (b.dx / 0.38) ** 2 + (b.dy / 0.43) ** 2 + (b.dz / 0.36) ** 2;
    return da - db;
  });
  return candidates[0].id;
}

function UploadedRoom({ onSock }) {
  const { scene } = useGLTF('/christmas-room-3d.glb');
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        // Keep original GLB materials and textures intact.
        if (Array.isArray(o.material)) o.material = o.material.map((m) => m.clone());
        else if (o.material) o.material = o.material.clone();
      }
    });
    return clone;
  }, [scene]);

  const handleClick = (e) => {
    e.stopPropagation();
    const sockId = findStocking(e.point);
    if (sockId) {
      onSock?.(sockId);
    }
  };

  const handleMove = (e) => {
    const sockId = findStocking(e.point);
    document.body.style.cursor = sockId ? 'pointer' : 'grab';
  };

  return (
    <primitive
      object={model}
      onClick={handleClick}
      onPointerMove={handleMove}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    />
  );
}

function Scene({ onSock, opened }) {
  const fireLight = useRef();
  useFrame(({ clock }) => {
    if (fireLight.current) {
      fireLight.current.intensity =
        1.8 + Math.sin(clock.elapsedTime * 7) * 0.35 +
        Math.sin(clock.elapsedTime * 11) * 0.16;
    }
  });

  // Convert captured world points into the local coordinates of the room group.
  // The room group is rotated 180 degrees around Y.
  const localSockLights = STOCKING_HITS.map((s) => ({
    id: s.id,
    position: [-s.x, s.y, -s.z],
  }));

  return (
    <>
      <color attach="background" args={['#182b28']} />
      <ambientLight intensity={1.05} />
      <directionalLight
        position={[-4, 7, 6]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <group rotation={[0, Math.PI, 0]}>
        <Suspense fallback={null}>
          <UploadedRoom onSock={onSock} />
          <Environment preset="apartment" />
        </Suspense>

        <pointLight
          ref={fireLight}
          position={[1.65, 1.45, -2.25]}
          color="#ff8b3b"
          intensity={2}
          distance={4}
        />

        {localSockLights.map((sock) => opened.includes(sock.id) && (
          <group key={sock.id} position={sock.position}>
            <pointLight color="#ffd36a" intensity={2.8} distance={1.25} />
            <Sparkles count={18} scale={[0.55, 0.6, 0.35]} size={3} color="#ffdf8b" />
          </group>
        ))}

        <Sparkles count={38} scale={[5.5, 4.5, 5]} size={2} speed={0.2} color="#ffe2a1" opacity={0.55} />
        <ContactShadows position={[0, 0.015, 0]} opacity={0.32} scale={8} blur={2.6} far={5} />
      </group>
    </>
  );
}

export default function ChristmasRoom3D({ onSock, opened = [] }) {
  return (
    <div className="three-room">
      <Canvas
        shadows
        dpr={[1, 1.7]}
        camera={{ position: [0, 4.05, 10.8], fov: 33 }}
        gl={{ antialias: true, alpha: false }}
      >
        <Scene onSock={onSock} opened={opened} />
        <OrbitControls
          makeDefault
          enablePan={false}
          minAzimuthAngle={-.55}
          maxAzimuthAngle={1.85}
          minPolarAngle={0.65}
          maxPolarAngle={1.75}
          minDistance={4.2}
          maxDistance={12.2}
          target={[0, 1.75, 0]}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
      <div className="camera-hint">แฟนลองแตะถุงเท้าบนเตาผิงดูสิคะะ</div>
    </div>
  );
}

useGLTF.preload('/christmas-room-3d.glb');
