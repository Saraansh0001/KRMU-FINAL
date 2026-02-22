"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, Line } from "@react-three/drei";
import * as THREE from "three";

// Demo graph data for the landing page preview
const DEMO_NODES = [
  { pos: [0, 0, 0] as [number, number, number], color: "#8b5cf6", size: 0.35 },
  { pos: [2, 1.5, 0.5] as [number, number, number], color: "#3b82f6", size: 0.2 },
  { pos: [-1.8, 1, -0.5] as [number, number, number], color: "#3b82f6", size: 0.22 },
  { pos: [1, -1.5, 1] as [number, number, number], color: "#10b981", size: 0.18 },
  { pos: [-2, -1, 0.8] as [number, number, number], color: "#10b981", size: 0.15 },
  { pos: [0.5, 2, -1] as [number, number, number], color: "#f59e0b", size: 0.17 },
  { pos: [-1, -2, -0.5] as [number, number, number], color: "#ec4899", size: 0.16 },
  { pos: [2.5, -0.5, -1] as [number, number, number], color: "#3b82f6", size: 0.19 },
  { pos: [-2.5, 0, 1.5] as [number, number, number], color: "#ec4899", size: 0.14 },
  { pos: [0, 1, 2] as [number, number, number], color: "#f59e0b", size: 0.21 },
];

const DEMO_EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
  [1, 5], [1, 7], [2, 6], [2, 8], [3, 7], [4, 8],
  [5, 9], [9, 1], [3, 9],
];

function FloatingNode({
  position,
  color,
  size,
}: {
  position: [number, number, number];
  color: string;
  size: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y =
        position[1] + Math.sin(clock.elapsedTime * 0.8 + offset) * 0.15;
      meshRef.current.position.x =
        position[0] + Math.cos(clock.elapsedTime * 0.5 + offset) * 0.08;
    }
  });

  return (
    <Sphere ref={meshRef} args={[size, 32, 32]} position={position}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        roughness={0.2}
        metalness={0.8}
      />
    </Sphere>
  );
}

function GraphEdges() {
  return (
    <>
      {DEMO_EDGES.map(([from, to], i) => (
        <Line
          key={i}
          points={[DEMO_NODES[from].pos, DEMO_NODES[to].pos]}
          color="#374151"
          lineWidth={1}
          opacity={0.4}
          transparent
        />
      ))}
    </>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {DEMO_NODES.map((node, i) => (
        <FloatingNode
          key={i}
          position={node.pos}
          color={node.color}
          size={node.size}
        />
      ))}
      <GraphEdges />
    </group>
  );
}

export default function GraphPreview3D({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        style={{ background: "transparent" }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.8} />
        <pointLight position={[-10, -10, -10]} intensity={0.3} color="#8b5cf6" />
        <Scene />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI / 1.5}
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>
    </div>
  );
}
