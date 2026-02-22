"use client";

import React, { useRef, useMemo, useCallback, useState } from "react";
import { Canvas, useFrame, useThree, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Sphere, Line, Html, Text } from "@react-three/drei";
import * as THREE from "three";
import type { GraphNode, GraphEdge, KnowledgeGraph } from "@/types";
import { NODE_TYPE_COLORS } from "@/lib/constants";
import { useGraphStore } from "@/store";

// ============ Single Node ============
function GraphNodeMesh({
  node,
  position,
  isSelected,
  isHovered,
  isRelated,
  onSelect,
  onHover,
}: {
  node: GraphNode;
  position: [number, number, number];
  isSelected: boolean;
  isHovered: boolean;
  isRelated: boolean;
  onSelect: (node: GraphNode) => void;
  onHover: (node: GraphNode | null) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);
  const baseSize = 0.15 + node.weight * 0.35;
  const color = node.color || NODE_TYPE_COLORS[node.type] || "#6b7280";

  useFrame(({ clock }) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y =
        position[1] + Math.sin(clock.elapsedTime * 0.6 + offset) * 0.05;

      // Scale on hover/select
      const targetScale = isSelected ? 1.4 : isHovered ? 1.2 : 1;
      meshRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.1
      );
    }
  });

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[baseSize, 32, 32]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(node);
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHover(node);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = "default";
        }}
      >
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 0.8 : isHovered ? 0.5 : isRelated ? 0.3 : 0.15}
          roughness={0.3}
          metalness={0.7}
          transparent
          opacity={isRelated || isSelected || isHovered ? 1 : 0.85}
        />
      </Sphere>

      {/* Label */}
      {(isHovered || isSelected) && (
        <Html
          position={[0, baseSize + 0.3, 0]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div className="bg-gray-900/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-gray-700/50 whitespace-nowrap">
            <p className="text-xs font-medium text-white">{node.label}</p>
            <p className="text-[10px] text-gray-400 capitalize">{node.type}</p>
          </div>
        </Html>
      )}

      {/* Glow ring for selected */}
      {isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[baseSize + 0.1, baseSize + 0.15, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

// ============ Edges ============
function GraphEdges({
  edges,
  nodePositions,
  selectedNodeId,
}: {
  edges: GraphEdge[];
  nodePositions: Map<string, [number, number, number]>;
  selectedNodeId: string | null;
}) {
  return (
    <>
      {edges.map((edge) => {
        const from = nodePositions.get(edge.source);
        const to = nodePositions.get(edge.target);
        if (!from || !to) return null;

        const isRelated =
          selectedNodeId === edge.source || selectedNodeId === edge.target;

        return (
          <Line
            key={edge.id}
            points={[from, to]}
            color={isRelated ? "#60a5fa" : "#1f2937"}
            lineWidth={isRelated ? 2 : 1}
            opacity={isRelated ? 0.8 : 0.3}
            transparent
          />
        );
      })}
    </>
  );
}

// ============ Scene ============
function GraphScene({ graph }: { graph: KnowledgeGraph }) {
  const { selectedNode, hoveredNode, selectNode, setHoveredNode } = useGraphStore();
  const groupRef = useRef<THREE.Group>(null);

  // Calculate positions using a simple force-directed-like layout
  const nodePositions = useMemo(() => {
    const positions = new Map<string, [number, number, number]>();
    const count = graph.nodes.length;

    graph.nodes.forEach((node, i) => {
      if (node.position) {
        positions.set(node.id, [node.position.x, node.position.y, node.position.z]);
      } else {
        // Distribute nodes in a sphere
        const phi = Math.acos(-1 + (2 * i) / count);
        const theta = Math.sqrt(count * Math.PI) * phi;
        const radius = 3 + Math.random() * 2;
        positions.set(node.id, [
          radius * Math.cos(theta) * Math.sin(phi),
          radius * Math.sin(theta) * Math.sin(phi),
          radius * Math.cos(phi),
        ]);
      }
    });
    return positions;
  }, [graph.nodes]);

  // Get related node IDs for highlighting
  const relatedNodeIds = useMemo(() => {
    if (!selectedNode) return new Set<string>();
    const ids = new Set<string>();
    graph.edges.forEach((edge) => {
      if (edge.source === selectedNode.id) ids.add(edge.target);
      if (edge.target === selectedNode.id) ids.add(edge.source);
    });
    return ids;
  }, [selectedNode, graph.edges]);

  return (
    <group ref={groupRef}>
      <GraphEdges
        edges={graph.edges}
        nodePositions={nodePositions}
        selectedNodeId={selectedNode?.id || null}
      />
      {graph.nodes.map((node) => {
        const pos = nodePositions.get(node.id);
        if (!pos) return null;
        return (
          <GraphNodeMesh
            key={node.id}
            node={node}
            position={pos}
            isSelected={selectedNode?.id === node.id}
            isHovered={hoveredNode?.id === node.id}
            isRelated={relatedNodeIds.has(node.id)}
            onSelect={selectNode}
            onHover={setHoveredNode}
          />
        );
      })}
    </group>
  );
}

// ============ Main Component ============
export default function KnowledgeGraph3D({
  graph,
  className,
}: {
  graph: KnowledgeGraph;
  className?: string;
}) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        style={{ background: "transparent" }}
        gl={{ alpha: true, antialias: true }}
        onPointerMissed={() => {
          useGraphStore.getState().selectNode(null);
        }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[15, 15, 15]} intensity={0.6} />
        <pointLight position={[-15, -15, -15]} intensity={0.2} color="#8b5cf6" />
        <GraphScene graph={graph} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          maxDistance={25}
          minDistance={3}
        />
      </Canvas>
    </div>
  );
}
