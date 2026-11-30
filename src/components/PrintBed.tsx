import { useRef } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import {type BuildVolume} from "@/lib/buildVolume";


interface PrintBedProps {
  printType?: "FDM" | "SLA";
  buildVolume: BuildVolume;
  isOversized?: boolean;
}

export default function PrintBed({ printType = "FDM", buildVolume, isOversized = false }: PrintBedProps) {
  const ref = useRef<THREE.Group>(null);

  // Determine actual build volume dimensions
  const vol = { l: buildVolume.x, w: buildVolume.y, h: buildVolume.z };
  const GRID_SIZE_X = vol.l;
  const GRID_SIZE_Z = vol.w;
  // Limit scene complexity for large-format printers.
  const gridStep = Math.max(10, Math.ceil(Math.max(GRID_SIZE_X, GRID_SIZE_Z) / 600) * 10);

  const bedColor = isOversized ? "#ef4444" : "#555555";
  const gridColor = isOversized ? "#ef4444" : "#0b0909";

  return (
    <group ref={ref} position={[0, -0.5, 0]}>
      {/* Base platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[GRID_SIZE_X, GRID_SIZE_Z]} />
        <meshStandardMaterial color={bedColor} roughness={0.8} />
      </mesh>
      
      {/* Rectangular Grid Lines */}
      <group position={[0, 0.01, 0]}>
        {/* Horizontal lines */}
        {Array.from({ length: Math.floor(GRID_SIZE_Z / gridStep) + 1 }).map((_, i) => (
          <mesh key={`h-${i}`} position={[0, 0, (i * gridStep) - (GRID_SIZE_Z / 2)]}>
            <boxGeometry args={[GRID_SIZE_X, 0.05, 0.1]} />
            <meshBasicMaterial color={gridColor} transparent opacity={isOversized ? 0.3 : 0.15} />
          </mesh>
        ))}
        {/* Vertical lines */}
        {Array.from({ length: Math.floor(GRID_SIZE_X / gridStep) + 1 }).map((_, i) => (
          <mesh key={`v-${i}`} position={[(i * gridStep) - (GRID_SIZE_X / 2), 0, 0]}>
            <boxGeometry args={[0.1, 0.05, GRID_SIZE_Z]} />
            <meshBasicMaterial color={gridColor} transparent opacity={isOversized ? 0.3 : 0.15} />
          </mesh>
        ))}
      </group>
      
      {/* Raised edges */}
      {[
        [0, 0.5, GRID_SIZE_Z / 2],
        [0, 0.5, -GRID_SIZE_Z / 2],
        [GRID_SIZE_X / 2, 0.5, 0],
        [-GRID_SIZE_X / 2, 0.5, 0],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={i < 2 ? [0, 0, 0] : [0, Math.PI / 2, 0]}>
          <boxGeometry args={[i < 2 ? GRID_SIZE_X : GRID_SIZE_Z, 1, 2]} />
          <meshStandardMaterial color={bedColor} />
        </mesh>
      ))}

      {/* Corner Dimension Labels */}
      <Html position={[GRID_SIZE_X / 2, 2, GRID_SIZE_Z / 2]} center style={{ pointerEvents: "none" }}>
        <div style={{ background: isOversized ? "rgba(239, 68, 68, 0.85)" : "rgba(10, 10, 15, 0.85)", backdropFilter: "blur(8px)", border: `1px solid ${isOversized ? '#fca5a5' : '#ffffff40'}`, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600, color: "#ffffff", fontFamily: "'Inter', -apple-system, sans-serif", whiteSpace: "nowrap", letterSpacing: "0.02em", boxShadow: `0 0 12px ${isOversized ? '#ef4444' : '#ffffff15'}` }}>
          {isOversized ? "OVERSIZED" : `${GRID_SIZE_X} x ${GRID_SIZE_Z} mm`}
        </div>
      </Html>

      <Html position={[-GRID_SIZE_X / 2, 1, GRID_SIZE_Z / 2]} center style={{ pointerEvents: "none" }}>
        <div style={{ background: "rgba(10, 10, 15, 0.85)", backdropFilter: "blur(8px)", border: `1px solid #ef444440`, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600, color: "#ef4444", fontFamily: "'Inter', -apple-system, sans-serif", whiteSpace: "nowrap", letterSpacing: "0.02em", boxShadow: `0 0 12px #ef444415` }}>
          Max L: {GRID_SIZE_X}mm
        </div>
      </Html>

      <Html position={[GRID_SIZE_X / 2, 1, -GRID_SIZE_Z / 2]} center style={{ pointerEvents: "none" }}>
        <div style={{ background: "rgba(10, 10, 15, 0.85)", backdropFilter: "blur(8px)", border: `1px solid #3b82f640`, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600, color: "#3b82f6", fontFamily: "'Inter', -apple-system, sans-serif", whiteSpace: "nowrap", letterSpacing: "0.02em", boxShadow: `0 0 12px #3b82f615` }}>
          Max W: {GRID_SIZE_Z}mm
        </div>
      </Html>

      {/* Height Indicator on the back corner */}
      <Html position={[-GRID_SIZE_X / 2, vol.h / 2, -GRID_SIZE_Z / 2]} center style={{ pointerEvents: "none" }}>
        <div className="flex flex-col items-center gap-1">
          <div className={`h-10 w-0.5 ${isOversized ? 'bg-red-500/50' : 'bg-[#22c55e]/50'}`} />
          <div style={{ background: "rgba(10, 10, 15, 0.85)", backdropFilter: "blur(8px)", border: `1px solid ${isOversized ? '#ef444440' : '#22c55e40'}`, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600, color: isOversized ? "#ef4444" : "#22c55e", fontFamily: "'Inter', -apple-system, sans-serif", whiteSpace: "nowrap", letterSpacing: "0.02em", boxShadow: `0 0 12px ${isOversized ? '#ef444415' : '#22c55e15'}` }}>
            Max H: {vol.h}mm
          </div>
          <div className={`h-10 w-0.5 ${isOversized ? 'bg-red-500/50' : 'bg-[#22c55e]/50'}`} />
        </div>
      </Html>
    </group>
  );
}
