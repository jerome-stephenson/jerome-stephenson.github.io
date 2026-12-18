"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { artFor, artworks, personas, revealTiming, type PersonaId } from "@/content/tour";
import { profile } from "@/content/site";
import { ArtFrame, CeilingSpot, Door, ROOM, RoomShell, Sign } from "./parts";

export const GOLD = "#b08d57";
export const DOOR_X: Record<PersonaId, number> = { hire: -4, invest: 0, collab: 4 };

/**
 * Eases the camera toward where it should be: drifting slightly with the
 * pointer while idle, walking up to a door when one is chosen.
 */
export function CameraRig({
  walkTo,
  stage,
  reduced,
  panelOpen,
}: {
  walkTo: number | null;
  stage: string;
  reduced: boolean;
  panelOpen: boolean;
}) {
  const { camera, pointer, size } = useThree();

  // Keep at least ~70° of horizontal view so narrow/portrait screens still see the side walls.
  const fov = useMemo(() => {
    const aspect = size.width / size.height;
    const minHFov = THREE.MathUtils.degToRad(70);
    const vFovForH = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(minHFov / 2) / aspect));
    return Math.min(95, Math.max(55, vFovForH));
  }, [size]);
  const look = useRef(new THREE.Vector3(0, 1.9, -8));
  const goal = useRef(new THREE.Vector3());
  const lookGoal = useRef(new THREE.Vector3());

  useEffect(() => {
    camera.position.set(0, 1.75, reduced ? 6.5 : 7.6);
    look.current.set(0, 1.9, -8);
  }, [stage, camera, reduced]);

  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const walking = walkTo !== null;
    const drift = reduced ? 0 : 1;
    // On wide screens rooms have an info panel on the right: aim the camera a little
    // right so the room's centre lands in the open space to the panel's left.
    const shift = panelOpen && stage !== "lobby" && state.size.width >= 640 ? 1 : 0;
    if (walking) {
      goal.current.set(walkTo, 1.65, -5.4);
      lookGoal.current.set(walkTo, 1.5, -8);
    } else {
      goal.current.set(0.9 * shift + pointer.x * 0.7 * drift, 1.75 + pointer.y * 0.25 * drift, 6.5);
      lookGoal.current.set(3.2 * shift + pointer.x * 1.4 * drift, 1.9 + pointer.y * 0.4 * drift, -8);
    }
    const k = Math.min(1, dt * (walking ? 1.5 : 2.2));
    camera.position.lerp(goal.current, k);
    look.current.lerp(lookGoal.current, k);
    camera.lookAt(look.current);
  });
  return null;
}

export function Atmosphere({ fog, dim = 1, far = 26 }: { fog: string; dim?: number; far?: number }) {
  return (
    <>
      <color attach="background" args={[fog]} />
      <fog attach="fog" args={[fog, 9, far]} />
      <ambientLight intensity={0.4 * dim} />
      <hemisphereLight args={["#ffe9c9", "#2a1418", 0.6 * dim]} />
      {/* soft wash so the walls read in the dark */}
      <pointLight position={[0, 4.5, 3]} intensity={6 * dim} distance={18} color="#ffd8a8" />
    </>
  );
}

/** Fades its children in, starting `at` seconds after it mounts. */
function FadeIn({ at, children }: { at: number; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    start.current ??= clock.elapsedTime;
    const k = THREE.MathUtils.clamp((clock.elapsedTime - start.current - at) / 1.2, 0, 1);
    group.current.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m) {
        m.transparent = true;
        m.opacity = k;
      }
    });
  });
  return <group ref={group}>{children}</group>;
}

/** Level 0: the lobby. Three doors, one per kind of visitor. */
export function Lobby({
  chosen,
  onChoose,
  onHover,
}: {
  chosen: PersonaId | null;
  onChoose: (id: PersonaId) => void;
  onHover: (on: boolean) => void;
}) {
  const art = artFor("lobby");
  return (
    <group>
      <Atmosphere fog="#060406" />
      <RoomShell floor="checker" wall="#2a0d12" trim={GOLD} />
      <Sign
        position={[0, 4.85, -ROOM.d / 2 + 0.02]}
        width={6.4}
        canvas={[1600, 300]}
        lines={[
          { text: profile.name.toUpperCase(), size: 120, color: "#f3d28c", spacing: 18 },
          { text: "LEVEL 0  ·  THE LOBBY", size: 50, color: "#c9a46a", spacing: 10 },
        ]}
      />
      {personas.map((p) => (
        <Door
          key={p.id}
          label={p.door}
          sublabel={p.prompt}
          position={[DOOR_X[p.id], 0, -ROOM.d / 2 + 0.01]}
          active={chosen === p.id}
          trim={GOLD}
          onSelect={() => onChoose(p.id)}
          onHover={onHover}
        />
      ))}
      {art && <ArtFrame art={art} position={[-ROOM.w / 2 + 0.03, 2.5, -4.6]} rotation={[0, Math.PI / 2, 0]} height={1.5} trim={GOLD} />}
      {/* velvet rope stanchions lining the path to the doors */}
      {[-1.6, 1.6].flatMap((x) => [1.5, -2.5].map((z) => [x, z] as const)).map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1, 12]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.02, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.04, 24]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {[-1.6, 1.6].map((x) => (
        <mesh key={`rope${x}`} position={[x, 0.85, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 4, 8]} />
          <meshStandardMaterial color="#7a0f1c" roughness={0.8} />
        </mesh>
      ))}
      <CeilingSpot position={[0, 5.9, 0]} intensity={26} />
      <CeilingSpot position={[-4, 5.9, -5]} intensity={14} />
      <CeilingSpot position={[4, 5.9, -5]} intensity={14} />
    </group>
  );
}

/** Level 1, room 1: CRC Event Management as a ballroom. */
export function Ballroom() {
  const art = artFor("crc-event-management");
  const tables: [number, number][] = [
    [-3.8, -2.5],
    [3.8, -2.5],
    [-3.8, 2],
    [3.8, 2],
  ];
  return (
    <group>
      <Atmosphere fog="#04070b" />
      <RoomShell floor="parquet" wall="#0f2230" trim={GOLD} />
      {/* stage and backdrop */}
      <mesh position={[0, 0.2, -ROOM.d / 2 + 1.4]}>
        <boxGeometry args={[7, 0.4, 2.6]} />
        <meshStandardMaterial color="#1b0f0a" roughness={0.5} />
      </mesh>
      <Sign
        position={[0, 3.2, -ROOM.d / 2 + 0.02]}
        width={6}
        canvas={[1600, 420]}
        lines={[
          { text: "CRC EVENT MANAGEMENT", size: 110, color: "#f3d28c", spacing: 12 },
          { text: "Website  ·  Blog  ·  Lead CRM  ·  Stats", size: 56, color: "#c9d6df", spacing: 4 },
          { text: "LEVEL 1  ·  THE BALLROOM", size: 44, color: "#c9a46a", spacing: 10 },
        ]}
      />
      {/* chandelier */}
      <group position={[0, 5.1, -0.5]}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.9, -0.15 * (i % 2), Math.sin(a) * 0.9]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color="#fff4dc" emissive="#ffd9a0" emissiveIntensity={2.5} toneMapped={false} />
            </mesh>
          );
        })}
        <mesh>
          <torusGeometry args={[0.9, 0.025, 8, 48]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
        </mesh>
        <pointLight intensity={18} distance={12} color="#ffe0b0" />
      </group>
      {/* round tables with candles */}
      {tables.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.38, 0]}>
            <cylinderGeometry args={[0.95, 1.05, 0.76, 32]} />
            <meshStandardMaterial color="#efe9df" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.18, 8]} />
            <meshStandardMaterial color="#fff8e8" emissive="#ffb347" emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 1.1, 0]} intensity={1.4} distance={2.5} color="#ffb867" />
        </group>
      ))}
      {art && <ArtFrame art={art} position={[-5, 2.4, -ROOM.d / 2 + 0.03]} rotation={[0, 0, 0]} height={1.2} maxWidth={2.2} trim={GOLD} />}
      <CeilingSpot position={[0, 5.9, -5.5]} intensity={30} color="#ffe7c2" />
      <CeilingSpot position={[-3.5, 5.9, 3]} intensity={10} />
      <CeilingSpot position={[3.5, 5.9, 3]} intensity={10} />
    </group>
  );
}

/**
 * Level 2: the gallery office. Every piece from the tour hangs together, and
 * the picture lights come up one by one before the artist is revealed.
 */
export function Gallery({ reduced }: { reduced: boolean }) {
  const { start: first } = revealTiming;
  const step = reduced ? 0 : revealTiming.step;
  const back = artworks.slice(0, 4);
  const side = artworks.slice(4);
  const revealSignAt = reduced ? 0 : first + artworks.length * step;
  return (
    <group>
      <Atmosphere fog="#030605" dim={0.45} />
      <RoomShell floor="parquet" wall="#10241b" trim={GOLD} />
      <Sign
        position={[0, 5.15, -ROOM.d / 2 + 0.02]}
        width={4.6}
        canvas={[1400, 200]}
        lines={[{ text: "LEVEL 2  ·  THE GALLERY OFFICE", size: 70, color: "#c9a46a", spacing: 12 }]}
      />
      <FadeIn at={revealSignAt}>
        <Sign
          position={[0, 4.35, -ROOM.d / 2 + 0.02]}
          width={7}
          canvas={[1600, 220]}
          emissive={1.1}
          lines={[{ text: `EVERY PIECE  ·  ${profile.name.toUpperCase()}`, size: 100, color: "#f3d28c", spacing: 14 }]}
        />
      </FadeIn>
      {back.map((art, i) => (
        <ArtFrame
          key={art.id}
          art={art}
          position={[-5.25 + i * 3.5, 2.35, -ROOM.d / 2 + 0.03]}
          rotation={[0, 0, 0]}
          height={1.7}
          maxWidth={2.9}
          trim={GOLD}
          credit={`${art.medium}  ·  ${profile.name}`}
          revealAt={first + i * step}
        />
      ))}
      {side.map((art, i) => (
        <ArtFrame
          key={art.id}
          art={art}
          position={[-ROOM.w / 2 + 0.03, 2.35, -5 + i * 3.4]}
          rotation={[0, Math.PI / 2, 0]}
          height={1.6}
          maxWidth={2.8}
          trim={GOLD}
          credit={`${art.medium}  ·  ${profile.name}`}
          revealAt={first + (back.length + i) * step}
        />
      ))}
      {/* the desk where the visitor "signs the guestbook" */}
      <group position={[1.8, 0, 1.2]}>
        <mesh position={[0, 0.74, 0]}>
          <boxGeometry args={[2.4, 0.08, 1.1]} />
          <meshStandardMaterial color="#3a2011" roughness={0.45} />
        </mesh>
        {[-1.1, 1.1].map((x) => (
          <mesh key={x} position={[x, 0.36, 0]}>
            <boxGeometry args={[0.08, 0.72, 1]} />
            <meshStandardMaterial color="#2b170d" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0.2, 0.8, 0.05]} rotation={[-Math.PI / 2, 0, 0.12]}>
          <planeGeometry args={[0.8, 0.55]} />
          <meshStandardMaterial color="#efe6d2" roughness={0.9} />
        </mesh>
        <mesh position={[-0.8, 1.05, -0.2]}>
          <cylinderGeometry args={[0.02, 0.12, 0.5, 12]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[-0.8, 1.35, -0.2]}>
          <coneGeometry args={[0.2, 0.18, 24, 1, true]} />
          <meshStandardMaterial color="#1f4d36" side={THREE.DoubleSide} emissive="#ffd28a" emissiveIntensity={0.25} />
        </mesh>
        <pointLight position={[-0.8, 1.2, -0.2]} intensity={2.5} distance={3} color="#ffcf8a" />
      </group>
    </group>
  );
}
