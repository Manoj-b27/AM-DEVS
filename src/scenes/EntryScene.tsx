
import { Html } from "@react-three/drei";

type BoxProps = {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
};

function Box({
  position,
  size,
  color,
  metalness = 0.05,
  roughness = 0.75,
  emissive = "#000000",
  emissiveIntensity = 0,
  castShadow = true,
  receiveShadow = true,
}: BoxProps) {
  return (
    <mesh
      position={position}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
}

function LightStrip({
  position,
  size,
}: {
  position: [number, number, number];
  size: [number, number, number];
}) {
  return (
    <Box
      position={position}
      size={size}
      color="#315EFB"
      emissive="#315EFB"
      emissiveIntensity={2.2}
      roughness={0.3}
      castShadow={false}
    />
  );
}

export default function EntryScene() {
  return (
    <group>
      {/* Environment lighting */}
      <ambientLight intensity={0.8} />

      {/* Main architectural lighting */}
      <directionalLight
        position={[-6, 12, 8]}
        intensity={2.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      <pointLight
        position={[0, 7, 0]}
        intensity={1.5}
        color="#FFFFFF"
        distance={25}
      />

      <pointLight
        position={[0, 3.5, -13]}
        intensity={2.5}
        color="#315EFB"
        distance={18}
      />

      {/* Main floor */}
      <Box
        position={[0, -0.3, -4]}
        size={[20, 0.5, 38]}
        color="#DCE3ED"
        roughness={0.55}
      />

      {/* Left architectural wall */}
      <Box
        position={[-9.4, 4, -4.5]}
        size={[0.4, 8.5, 26]}
        color="#E9EDF4"
      />

      {/* Right architectural wall */}
      <Box
        position={[9.4, 4, -4.5]}
        size={[0.4, 8.5, 26]}
        color="#E9EDF4"
      />

      {/* Rear wall */}
      <Box
        position={[0, 4, -17.5]}
        size={[19.2, 8.5, 0.5]}
        color="#E4EAF3"
      />

      {/* Open architectural ceiling beams */}
      {[6, 0, -6, -12, -17].map((z) => (
        <Box
          key={z}
          position={[0, 8.2, z]}
          size={[18.8, 0.3, 0.55]}
          color="#FFFFFF"
          metalness={0.25}
        />
      ))}

      {/* Entrance structure: left pillar */}
      <Box
        position={[-5.3, 4, 7.8]}
        size={[0.55, 8.2, 0.7]}
        color="#FFFFFF"
        metalness={0.3}
      />

      {/* Entrance structure: right pillar */}
      <Box
        position={[5.3, 4, 7.8]}
        size={[0.55, 8.2, 0.7]}
        color="#FFFFFF"
        metalness={0.3}
      />

      {/* Entrance header */}
      <Box
        position={[0, 8.05, 7.8]}
        size={[11.1, 0.5, 0.7]}
        color="#FFFFFF"
        metalness={0.3}
      />

      {/* Blue architectural accents */}
      <LightStrip
        position={[-5.02, 4, 7.42]}
        size={[0.045, 7.4, 0.035]}
      />

      <LightStrip
        position={[5.02, 4, 7.42]}
        size={[0.045, 7.4, 0.035]}
      />

      {/* Illuminated floor pathways */}
      <LightStrip
        position={[-4.9, -0.025, -4]}
        size={[0.045, 0.025, 23]}
      />

      <LightStrip
        position={[4.9, -0.025, -4]}
        size={[0.045, 0.025, 23]}
      />

      {/* Floor direction markers */}
      {[-12, -8, -4, 0, 4].map((z) => (
        <Box
          key={z}
          position={[0, -0.025, z]}
          size={[0.45, 0.025, 0.035]}
          color="#315EFB"
          emissive="#315EFB"
          emissiveIntensity={1.5}
          castShadow={false}
        />
      ))}

      {/* Rear display wall */}
      <Box
        position={[0, 3.1, -17.12]}
        size={[11.5, 3.9, 0.18]}
        color="#101827"
        metalness={0.45}
        roughness={0.35}
      />

      {/* Display border */}
      <LightStrip
        position={[0, 5.08, -17.0]}
        size={[11.7, 0.035, 0.04]}
      />

      {/* AM DEVS branding inside the environment */}
      <Html
        position={[0, 5.9, -16.98]}
        center
        transform
        distanceFactor={8}
      >
        <div className="am-world-sign">
          <div className="am-world-sign__name">
            AM <span>DEVS</span>
          </div>
          <div className="am-world-sign__subtitle">
            CREATIVE DIGITAL STUDIO
          </div>
        </div>
      </Html>

      {/* Rear display information */}
      <Html
        position={[0, 3.05, -16.96]}
        center
        transform
        distanceFactor={8}
      >
        <div className="am-display-copy">
          <span>DESIGN</span>
          <span className="am-display-copy__accent">DEVELOP</span>
          <span>DELIVER</span>
        </div>
      </Html>

      {/* Left digital display */}
      <Box
        position={[-9.08, 3.5, -5]}
        size={[0.18, 3.5, 5.2]}
        color="#111C32"
        metalness={0.35}
        roughness={0.4}
      />

      <Html
        position={[-8.96, 3.5, -5]}
        rotation={[0, Math.PI / 2, 0]}
        center
        transform
        distanceFactor={7}
      >
        <div className="am-side-display">
          <span>01 / CREATIVE</span>
          <strong>DESIGN</strong>
          <small>Ideas into interfaces.</small>
        </div>
      </Html>

      {/* Right digital display */}
      <Box
        position={[9.08, 3.5, -5]}
        size={[0.18, 3.5, 5.2]}
        color="#111C32"
        metalness={0.35}
        roughness={0.4}
      />

      <Html
        position={[8.96, 3.5, -5]}
        rotation={[0, -Math.PI / 2, 0]}
        center
        transform
        distanceFactor={7}
      >
        <div className="am-side-display">
          <span>02 / TECHNOLOGY</span>
          <strong>DEVELOP</strong>
          <small>Built for the future.</small>
        </div>
      </Html>

      {/* Side wall architectural details */}
      {[-11, -1, 9].map((z) => (
        <group key={z}>
          <LightStrip
            position={[-9.16, 7.3, z]}
            size={[0.06, 0.035, 0.8]}
          />
          <LightStrip
            position={[9.16, 7.3, z]}
            size={[0.06, 0.035, 0.8]}
          />
        </group>
      ))}

      {/* Small architectural floor platform */}
      <Box
        position={[0, -0.02, -12.5]}
        size={[13, 0.12, 2]}
        color="#D2DBE9"
        metalness={0.2}
      />
    </group>
  );
}
