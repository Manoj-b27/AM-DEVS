
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

import EntryScene from "@/scenes/EntryScene";

type ExperienceProps = {
  entered: boolean;
};

function CameraController({ entered }: ExperienceProps) {
  const startPosition = useMemo(
    () => new THREE.Vector3(0, 3.1, 19),
    []
  );

  const insidePosition = useMemo(
    () => new THREE.Vector3(0, 3.1, 6.5),
    []
  );

  const startLook = useMemo(
    () => new THREE.Vector3(0, 3.1, -9),
    []
  );

  const insideLook = useMemo(
    () => new THREE.Vector3(0, 3.1, -16),
    []
  );

  const desiredPosition = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const currentLook = useMemo(
    () => startLook.clone(),
    [startLook]
  );

  useFrame((state, delta) => {
    const speed = 1 - Math.exp(-delta * 1.8);

    desiredPosition.copy(
      entered ? insidePosition : startPosition
    );

    // Gentle pointer-based camera parallax
    desiredPosition.x += state.pointer.x * 0.16;
    desiredPosition.y += state.pointer.y * 0.08;

    state.camera.position.lerp(
      desiredPosition,
      speed
    );

    currentLook.lerp(
      entered ? insideLook : startLook,
      speed
    );

    state.camera.lookAt(currentLook);
  });

  return null;
}

export default function Experience({
  entered,
}: ExperienceProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{
        position: [0, 3.1, 19],
        fov: 42,
        near: 0.1,
        far: 100,
      }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
      }}
      fallback={
        <div className="am-webgl-fallback">
          <h2>AM DEVS</h2>
          <p>
            Your browser does not support this 3D experience.
            Please use a compatible browser.
          </p>
        </div>
      }
    >
      <color attach="background" args={["#EAF0F8"]} />

      <fog
        attach="fog"
        args={["#EAF0F8", 25, 55]}
      />

      <hemisphereLight
        args={["#FFFFFF", "#B5C5DA", 1.3]}
      />

      <CameraController entered={entered} />

      <EntryScene />
    </Canvas>
  );
}
