"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { placardCredit, type Artwork } from "@/content/tour";

// Room dimensions shared by every room.
export const ROOM = { w: 14, d: 16, h: 6 } as const;

/** Text drawn to a canvas, used for signs and placards (no font download needed). */
export function useTextTexture(
  lines: { text: string; size: number; color: string; font?: string; spacing?: number }[],
  width = 1024,
  height = 256,
  background?: string,
) {
  const key = JSON.stringify(lines);
  return useMemo(() => {
    const parsed: typeof lines = JSON.parse(key);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const total = parsed.reduce((s, l) => s + l.size * 1.25, 0);
    let y = (height - total) / 2;
    for (const l of parsed) {
      // Shrink any line that would overflow the sign instead of clipping it.
      const fontAt = (px: number) => l.font ?? `600 ${px}px Georgia, "Times New Roman", serif`;
      ctx.letterSpacing = `${l.spacing ?? 0}px`;
      ctx.font = fontAt(l.size);
      const maxW = width * 0.92;
      const measured = ctx.measureText(l.text).width + (l.spacing ?? 0) * l.text.length;
      if (measured > maxW) ctx.font = fontAt(Math.floor((l.size * maxW) / measured));
      ctx.fillStyle = l.color;
      y += l.size * 0.625;
      ctx.fillText(l.text, width / 2, y);
      y += l.size * 0.625;
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [key, width, height, background]);
}

export function Sign({
  lines,
  position,
  rotation,
  width,
  emissive = 0.9,
  canvas = [1024, 256] as [number, number],
  background,
}: {
  lines: Parameters<typeof useTextTexture>[0];
  position: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  emissive?: number;
  canvas?: [number, number];
  background?: string;
}) {
  const tex = useTextTexture(lines, canvas[0], canvas[1], background);
  const height = (width * canvas[1]) / canvas[0];
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={tex}
        emissiveMap={tex}
        emissive="white"
        emissiveIntensity={emissive}
        transparent
        toneMapped={false}
      />
    </mesh>
  );
}

export function makeCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeat: [number, number],
  size = 256,
) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(...repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export type FloorKind = "checker" | "parquet" | "stone" | "concrete" | "carpet";

const FLOORS: Record<FloorKind, () => THREE.CanvasTexture> = {
  checker: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#e9e1cf";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#0d0b0b";
      ctx.fillRect(0, 0, s / 2, s / 2);
      ctx.fillRect(s / 2, s / 2, s / 2, s / 2);
    }, [ROOM.w / 2, ROOM.d / 2]),
  parquet: () =>
    makeCanvasTexture((ctx, s) => {
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? "#4a2a17" : "#3a2011";
        ctx.fillRect(0, (i * s) / 8, s, s / 8);
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect((i * 37) % s, (i * s) / 8, 2, s / 8);
      }
    }, [ROOM.w / 3, ROOM.d / 3]),
  stone: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#cbbfa8";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#8f846f";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, s / 2, s / 2);
      ctx.strokeRect(s / 2, 0, s / 2, s / 2);
      ctx.strokeRect(s / 4, s / 2, s / 2, s / 2);
    }, [ROOM.w / 2, ROOM.d / 2]),
  concrete: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#3a3d42";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(((i * 7919) % 100) / 100) * 0.06})`;
        ctx.fillRect((i * 53) % s, (i * 97) % s, 2, 2);
      }
      ctx.fillStyle = "#2c2f33";
      ctx.fillRect(0, 0, s, 3);
      ctx.fillRect(0, 0, 3, s);
    }, [ROOM.w / 3, ROOM.d / 3]),
  carpet: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#4a0f17";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#6b1a24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s / 2, 0);
      ctx.lineTo(s, s / 2);
      ctx.lineTo(s / 2, s);
      ctx.lineTo(0, s / 2);
      ctx.closePath();
      ctx.stroke();
    }, [ROOM.w / 2, ROOM.d / 2]),
};

/**
 * Floor, walls and ceiling of one room, seen from inside.
 * `open` makes it an open-air space: no ceiling, low parapet walls at the sides.
 * `back={false}` drops the back wall too (for a skyline view).
 */
export function RoomShell({
  floor,
  wall,
  trim,
  ceiling = "#07060a",
  open = false,
  back = true,
}: {
  floor: FloorKind;
  wall: string;
  trim: string;
  ceiling?: string;
  open?: boolean;
  back?: boolean;
}) {
  const floorTex = useMemo(() => FLOORS[floor](), [floor]);
  const { w, d, h } = ROOM;
  const sideH = open ? 1 : h;
  const pilasters = [-w / 2 + 0.15, w / 2 - 0.15];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} roughness={0.55} metalness={0.05} />
      </mesh>
      {!open && (
        <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color={ceiling} />
        </mesh>
      )}
      {back && (
        <mesh position={[0, h / 2, -d / 2]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial color={wall} roughness={0.9} />
        </mesh>
      )}
      {open ? (
        // parapets: solid low walls so the open space still reads as a room
        [
          { p: [-w / 2, 0.5, 0], s: [0.3, 1, d] },
          { p: [w / 2, 0.5, 0], s: [0.3, 1, d] },
          ...(back ? [] : [{ p: [0, 0.5, -d / 2], s: [w, 1, 0.3] }]),
        ].map(({ p, s }) => (
          <mesh key={p.join()} position={p as [number, number, number]}>
            <boxGeometry args={s as [number, number, number]} />
            <meshStandardMaterial color={wall} roughness={0.85} />
          </mesh>
        ))
      ) : (
        <>
          <mesh position={[0, h / 2, d / 2]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial color={wall} roughness={0.9} />
          </mesh>
          <mesh position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[d, h]} />
            <meshStandardMaterial color={wall} roughness={0.9} />
          </mesh>
          <mesh position={[w / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[d, h]} />
            <meshStandardMaterial color={wall} roughness={0.9} />
          </mesh>
        </>
      )}
      {/* deco trim: rail along the top of the side walls, baseboard, pilasters on the back wall corners */}
      {[0.08, sideH - 0.08].map((y) =>
        [-w / 2 + 0.02, w / 2 - 0.02].map((x) => (
          <mesh key={`${x}-${y}`} position={[open ? x * 0.99 : x, open && y > 0.5 ? sideH + 0.04 : y, 0]}>
            <boxGeometry args={[open ? 0.36 : 0.05, open ? 0.08 : 0.12, d]} />
            <meshStandardMaterial color={trim} metalness={0.8} roughness={0.3} />
          </mesh>
        )),
      )}
      {back &&
        pilasters.map((x) => (
          <mesh key={x} position={[x, h / 2, -d / 2 + 0.1]}>
            <boxGeometry args={[0.3, h, 0.2]} />
            <meshStandardMaterial color={trim} metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
    </group>
  );
}

/** Framed original artwork with its own picture light and a small placard. */
export function ArtFrame({
  art,
  position,
  rotation,
  height: maxHeight,
  maxWidth = Infinity,
  trim,
  credit = placardCredit,
  revealAt,
}: {
  art: Artwork;
  position: [number, number, number];
  rotation: [number, number, number];
  height: number;
  maxWidth?: number;
  trim: string;
  credit?: string;
  /** Seconds after mount when this piece's light fades up (for the gallery reveal). */
  revealAt?: number;
}) {
  const tex = useTexture(art.src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const aspect = art.width / art.height;
  const height = Math.min(maxHeight, maxWidth / aspect);
  const width = height * aspect;
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (revealAt === undefined || !light.current) return;
    start.current ??= clock.elapsedTime;
    const t = clock.elapsedTime - start.current - revealAt;
    light.current.intensity = 14 * THREE.MathUtils.clamp(t / 0.8, 0, 1);
  });
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[width + 0.16, height + 0.16, 0.05]} />
        <meshStandardMaterial color={trim} metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
      <Sign
        position={[0, -height / 2 - 0.22, 0.01]}
        width={0.9}
        canvas={[1024, 256]}
        background="#efe6d2"
        emissive={0.35}
        lines={[
          { text: art.title, size: 70, color: "#1a1410" },
          { text: credit, size: 44, color: "#4b4036" },
        ]}
      />
      <primitive object={target} position={[0, 0, 0]} />
      <spotLight
        ref={light}
        position={[0, height / 2 + 0.9, 1.2]}
        target={target}
        angle={0.55}
        penumbra={0.7}
        intensity={revealAt === undefined ? 14 : 0}
        distance={6}
        color="#ffe2b8"
      />
    </group>
  );
}

/** A clickable door with a sign above it. Glows on hover or keyboard focus. */
export function Door({
  label,
  sublabel,
  position,
  active,
  trim,
  onSelect,
  onHover,
}: {
  label: string;
  sublabel: string;
  position: [number, number, number];
  active: boolean;
  trim: string;
  onSelect: () => void;
  onHover: (on: boolean) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const lit = hovered || active;
  useFrame((_, dt) => {
    if (!glow.current) return;
    const goal = lit ? 1.6 : 0.15;
    glow.current.emissiveIntensity += (goal - glow.current.emissiveIntensity) * Math.min(1, dt * 6);
  });
  return (
    <group position={position}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(true);
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(false);
        }}
      >
        {/* frame */}
        <mesh position={[0, 1.45, 0.05]}>
          <boxGeometry args={[1.9, 2.9, 0.12]} />
          <meshStandardMaterial ref={glow} color={trim} emissive="#ffb347" emissiveIntensity={0.15} metalness={0.8} roughness={0.3} />
        </mesh>
        {/* door panel */}
        <mesh position={[0, 1.35, 0.13]}>
          <boxGeometry args={[1.55, 2.7, 0.06]} />
          <meshStandardMaterial color="#2b170d" roughness={0.55} />
        </mesh>
        {/* deco panel inlays */}
        {[0.75, 1.95].map((y) => (
          <mesh key={y} position={[0, y, 0.17]}>
            <boxGeometry args={[1.15, 0.9, 0.02]} />
            <meshStandardMaterial color="#3d2112" roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0.58, 1.3, 0.2]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color={trim} metalness={1} roughness={0.2} />
        </mesh>
      </group>
      <Sign
        position={[0, 3.3, 0.06]}
        width={2.1}
        canvas={[1024, 300]}
        lines={[
          { text: label.toUpperCase(), size: 110, color: lit ? "#ffd27a" : "#d8b26e", spacing: 14 },
          { text: sublabel, size: 46, color: "#bfae93" },
        ]}
      />
      <pointLight position={[0, 3.1, 0.8]} intensity={lit ? 5 : 1.6} distance={4} color="#ffcf8a" />
    </group>
  );
}

/** Soft cone of light falling from the ceiling, for atmosphere. */
export function CeilingSpot({ position, color = "#ffd9a0", intensity = 22 }: { position: [number, number, number]; color?: string; intensity?: number }) {
  const target = useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      <primitive object={target} position={[position[0], 0, position[2]]} />
      <spotLight position={position} target={target} angle={0.42} penumbra={0.8} intensity={intensity} distance={9} color={color} />
    </>
  );
}
