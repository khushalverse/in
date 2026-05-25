import { useRef } from "react";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import skyImage from "../assets/images/nebula.jpeg";

export function Sky({ isRotating }) {
  const texture = useTexture(skyImage);
  const skyRef = useRef();

  // Rotates the sky dome frame rate-independently all the time
  useFrame((_, delta) => {
    skyRef.current.rotation.y += 0.012 * delta; // Slow and beautiful cosmic space drift
  });

  return (
    <mesh ref={skyRef}>
      {/* Creates a massive sphere surrounding the entire scene */}
      <sphereGeometry args={[500, 60, 40]} />
      {/* Maps the panorama onto the inside walls of the sphere */}
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}
