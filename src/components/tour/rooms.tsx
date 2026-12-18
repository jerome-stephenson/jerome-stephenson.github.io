"use client";

import { useMemo, useRef, type ComponentType } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { artFor } from "@/content/tour";
import { ArtFrame, CeilingSpot, ROOM, RoomShell, Sign, makeCanvasTexture } from "./parts";
import { Atmosphere, Ballroom, GOLD } from "./scenes";

type RoomProps = { reduced: boolean };
const BACK = -ROOM.d / 2;

/** The room's title on its back wall (or on a freestanding board when there's no wall). */
function RoomTitle({
  name,
  line,
  setting,
  y = 3.6,
  z = BACK + 0.02,
  width = 6,
}: {
  name: string;
  line: string;
  setting: string;
  y?: number;
  z?: number;
  width?: number;
}) {
  return (
    <Sign
      position={[0, y, z]}
      width={width}
      canvas={[1600, 420]}
      lines={[
        { text: name.toUpperCase(), size: 110, color: "#f3d28c", spacing: 12 },
        { text: line, size: 56, color: "#d9e2e8", spacing: 3 },
        { text: `LEVEL 1  ·  ${setting.toUpperCase()}`, size: 44, color: "#c9a46a", spacing: 10 },
      ]}
    />
  );
}

/** The room's piece of original art, hung on the back wall to the left. */
function RoomArt({ slug, y = 2.4, height = 1.4, x = -4.8 }: { slug: string; y?: number; height?: number; x?: number }) {
  const art = artFor(slug);
  if (!art) return null;
  return <ArtFrame art={art} position={[x, y, BACK + 0.03]} rotation={[0, 0, 0]} height={height} maxWidth={2.6} trim={GOLD} />;
}

/* ───────────────────────── 3ABN Pools: the poolside terrace ───────────────────────── */

function Pool({ reduced }: RoomProps) {
  const water = useMemo(
    () =>
      makeCanvasTexture((ctx, s) => {
        ctx.fillStyle = "#1b8fb8";
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = "rgba(210,245,255,0.45)";
        ctx.lineWidth = 3;
        for (let i = 0; i < 14; i++) {
          ctx.beginPath();
          const y = (i * s) / 14;
          ctx.moveTo(0, y);
          for (let x = 0; x <= s; x += 16) ctx.lineTo(x, y + Math.sin((x / s) * Math.PI * 4 + i) * 6);
          ctx.stroke();
        }
      }, [2, 2]),
    [],
  );
  // Drift the ripples by moving the texture through the material (the hook result itself stays untouched).
  const waterMat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((_, dt) => {
    const map = waterMat.current?.map;
    if (reduced || !map) return;
    map.offset.x += dt * 0.02;
    map.offset.y += dt * 0.035;
  });
  const [w, d] = [5.5, 7];
  const coping = "#e8dfcc";
  return (
    <group position={[1.5, 0, -0.5]}>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial ref={waterMat} map={water} emissive="#0e6f94" emissiveIntensity={0.9} roughness={0.15} metalness={0.2} />
      </mesh>
      {[
        [0, -d / 2, w + 0.5, 0.25],
        [0, d / 2, w + 0.5, 0.25],
        [-w / 2, 0, 0.25, d],
        [w / 2, 0, 0.25, d],
      ].map(([x, z, sx, sz]) => (
        <mesh key={`${x}${z}`} position={[x, 0.08, z]}>
          <boxGeometry args={[sx, 0.16, sz]} />
          <meshStandardMaterial color={coping} roughness={0.7} />
        </mesh>
      ))}
      <pointLight position={[0, 0.4, 0]} intensity={8} distance={7} color="#5fd8ff" />
    </group>
  );
}

function LoungeChair({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.7, 0.12, 1.8]} />
        <meshStandardMaterial color="#f1ede4" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.65, -0.75]} rotation={[0.9, 0, 0]}>
        <boxGeometry args={[0.7, 0.1, 0.8]} />
        <meshStandardMaterial color="#f1ede4" roughness={0.8} />
      </mesh>
      {[-0.3, 0.3].flatMap((x) => [-0.8, 0.8].map((z) => [x, z])).map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.12, z]}>
          <boxGeometry args={[0.05, 0.24, 0.05]} />
          <meshStandardMaterial color="#c7a26b" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

/** A strand of warm bulbs hanging between two points with a gentle sag. */
function StringLights({ from, to, count = 14 }: { from: THREE.Vector3Tuple; to: THREE.Vector3Tuple; count?: number }) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1);
        const p = a.clone().lerp(b, t);
        p.y -= Math.sin(t * Math.PI) * 0.6;
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#fff2cc" emissive="#ffcf7a" emissiveIntensity={2.2} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

function Terrace({ reduced }: RoomProps) {
  return (
    <group>
      <Atmosphere fog="#0b1730" far={40} />
      <RoomShell floor="stone" wall="#d6c7aa" trim="#c7a26b" open />
      <RoomTitle name="3ABN Pools" line="Hand-built site for a Central Florida pool contractor" setting="The Poolside Terrace" />
      <RoomArt slug="3abn-pools" />
      <Pool reduced={reduced} />
      <LoungeChair position={[-4.6, 0, -1.8]} rotation={0.3} />
      <LoungeChair position={[-4.6, 0, 1.6]} rotation={0.3} />
      {/* umbrella */}
      <group position={[-5.6, 0, 0]}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.4, 8]} />
          <meshStandardMaterial color="#c7a26b" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <coneGeometry args={[1.4, 0.5, 12, 1, true]} />
          <meshStandardMaterial color="#e9e2d0" side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      </group>
      <StringLights from={[-6.8, 5, BACK + 0.2]} to={[6.8, 4.4, 4]} />
      <StringLights from={[6.8, 5, BACK + 0.2]} to={[-6.8, 4.4, 4]} />
      <CeilingSpot position={[0, 6, -5.5]} intensity={18} />
    </group>
  );
}

/* ───────────────────────── ZBK26: the rooftop ───────────────────────── */

function Skyline() {
  const windows = useMemo(
    () =>
      makeCanvasTexture((ctx, s) => {
        ctx.fillStyle = "#0d1118";
        ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 16; r++)
          for (let c = 0; c < 8; c++) {
            const lit = (r * 31 + c * 17) % 5 === 0 || (r * 7 + c * 13) % 9 === 0;
            ctx.fillStyle = lit ? "#ffd58a" : "#1a2230";
            ctx.fillRect(c * 32 + 8, r * 16 + 4, 16, 8);
          }
      }, [1, 1]),
    [],
  );
  const towers = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = -Math.PI * 0.95 + (i / 21) * Math.PI * 0.9;
        const r = 26 + ((i * 37) % 9);
        return {
          x: Math.cos(angle) * r,
          z: Math.sin(angle) * r * 0.9 - 6,
          w: 3 + ((i * 13) % 4),
          h: 8 + ((i * 29) % 18),
        };
      }),
    [],
  );
  return (
    <group>
      {towers.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2 - 6, t.z]}>
          <boxGeometry args={[t.w, t.h, t.w]} />
          <meshStandardMaterial color="#0d1118" emissive="#ffffff" emissiveMap={windows} emissiveIntensity={0.9} />
        </mesh>
      ))}
      <mesh position={[-14, 16, -40]}>
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial color="#f4ecd6" fog={false} />
      </mesh>
    </group>
  );
}

function Rooftop() {
  return (
    <group>
      <Atmosphere fog="#0a1222" far={70} />
      <directionalLight position={[-10, 12, -20]} intensity={0.6} color="#bcd0ff" />
      <RoomShell floor="concrete" wall="#2c2f33" trim="#7c8a96" open back={false} />
      <Skyline />
      {/* billboard standing on the roof's far edge */}
      <group position={[0, 0, BACK + 0.6]}>
        {[-2.6, 2.6].map((x) => (
          <mesh key={x} position={[x, 1.6, 0]}>
            <boxGeometry args={[0.12, 3.2, 0.12]} />
            <meshStandardMaterial color="#5a636d" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 3.9, -0.05]}>
          <boxGeometry args={[6.2, 1.7, 0.08]} />
          <meshStandardMaterial color="#0b0f16" />
        </mesh>
      </group>
      <RoomTitle name="ZBK26" line="Weather intelligence app  ·  01SA AI agents" setting="The Rooftop" y={3.9} z={BACK + 0.6} />
      {/* neon "skate score" sign: ZBK's five-factor score */}
      <Sign
        position={[-4.4, 2.2, BACK + 1.2]}
        rotation={[0, 0.35, 0]}
        width={2.4}
        canvas={[1024, 420]}
        emissive={1.4}
        lines={[
          { text: "SKATE SCORE", size: 90, color: "#7ef9c6", spacing: 10 },
          { text: "87", size: 190, color: "#7ef9c6" },
        ]}
      />
      {/* skate ramp and grind rail */}
      <mesh position={[-3.2, 0.45, -2.5]} rotation={[0, 0.5, -0.32]}>
        <boxGeometry args={[2.6, 0.12, 1.8]} />
        <meshStandardMaterial color="#8a6a45" roughness={0.6} />
      </mesh>
      <group position={[3.4, 0, -0.5]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 3.2, 10]} />
          <meshStandardMaterial color="#c8d1da" metalness={0.9} roughness={0.2} />
        </mesh>
        {[-1.4, 1.4].map((x) => (
          <mesh key={x} position={[x, 0.25, 0]}>
            <boxGeometry args={[0.06, 0.5, 0.06]} />
            <meshStandardMaterial color="#8d97a1" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>
      <pointLight position={[-4.4, 2.2, BACK + 2]} intensity={4} distance={5} color="#7ef9c6" />
      <pointLight position={[0, 4, 2]} intensity={6} distance={14} color="#ffe0b0" />
    </group>
  );
}

/* ───────────────────────── PreOnlyi: the library ───────────────────────── */

function Bookshelf({ side }: { side: -1 | 1 }) {
  const spines = useMemo(
    () =>
      makeCanvasTexture(
        (ctx, s) => {
          const colors = ["#6b1a24", "#1f4d36", "#22334f", "#7a5a2a", "#3d2a4f", "#8c7b5a", "#2b2b2b", "#5a1f12"];
          ctx.fillStyle = "#24150c";
          ctx.fillRect(0, 0, s, s);
          for (let row = 0; row < 4; row++) {
            let x = 4;
            let i = row * 7;
            while (x < s - 4) {
              const w = 8 + ((i * 7) % 10);
              const h = 44 + ((i * 11) % 14);
              ctx.fillStyle = colors[i % colors.length];
              ctx.fillRect(x, row * 64 + (60 - h), w, h);
              ctx.fillStyle = "rgba(240,210,140,0.5)";
              ctx.fillRect(x + 2, row * 64 + (60 - h) + 8, w - 4, 2);
              x += w + 1;
              i++;
            }
            ctx.fillStyle = "#4a2c18";
            ctx.fillRect(0, row * 64 + 60, s, 4);
          }
        },
        [4, 1],
        512,
      ),
    [],
  );
  const x = side * (ROOM.w / 2 - 0.25);
  return (
    <group position={[x, 0, -1]}>
      <mesh rotation={[0, -side * (Math.PI / 2), 0]} position={[-side * 0.21, 2.3, 0]}>
        <planeGeometry args={[12, 4.6]} />
        <meshStandardMaterial map={spines} roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        <boxGeometry args={[0.4, 4.7, 12.2]} />
        <meshStandardMaterial color="#2b180d" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Library() {
  return (
    <group>
      <Atmosphere fog="#080504" />
      <RoomShell floor="carpet" wall="#2a1a10" trim={GOLD} />
      <Bookshelf side={-1} />
      <Bookshelf side={1} />
      <RoomTitle name="PreOnlyi" line="Private journaling that maps how your thinking connects" setting="The Library" y={4.4} />
      <RoomArt slug="preonlyi" y={2.2} height={1.5} x={-4.2} />
      {/* reading desk with a banker's lamp */}
      <group position={[1.2, 0, -2.5]}>
        <mesh position={[0, 0.76, 0]}>
          <boxGeometry args={[2.6, 0.08, 1.2]} />
          <meshStandardMaterial color="#3a2011" roughness={0.4} />
        </mesh>
        {[-1.2, 1.2].map((x) => (
          <mesh key={x} position={[x, 0.37, 0]}>
            <boxGeometry args={[0.1, 0.74, 1.1]} />
            <meshStandardMaterial color="#2b170d" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[-0.2, 0.84, 0.1]} rotation={[-Math.PI / 2, 0, -0.15]}>
          <planeGeometry args={[0.7, 0.5]} />
          <meshStandardMaterial color="#efe6d2" roughness={0.9} />
        </mesh>
        <mesh position={[0.8, 1.12, -0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.6, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#1f6b45" emissive="#2a8a5a" emissiveIntensity={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.8, 0.95, -0.2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.35, 8]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
        </mesh>
        <pointLight position={[0.8, 1, -0.1]} intensity={4} distance={4} color="#ffe2a8" />
      </group>
      {[-1.8, 4].map((x) => (
        <group key={x} position={[x, 0, 1.6]} rotation={[0, x < 0 ? 0.5 : -0.5, 0]}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[1.1, 0.5, 1]} />
            <meshStandardMaterial color="#5a1f12" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.85, -0.42]}>
            <boxGeometry args={[1.1, 0.9, 0.18]} />
            <meshStandardMaterial color="#5a1f12" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <CeilingSpot position={[0, 5.9, -4]} intensity={18} />
      <CeilingSpot position={[0, 5.9, 2]} intensity={10} />
      <pointLight position={[0, 4.2, 0]} intensity={16} distance={18} color="#ffd9a0" />
      {[-1, 1].flatMap((side) =>
        [-4.5, 1.5].map((z) => (
          <pointLight key={`${side}${z}`} position={[side * 5.2, 3.6, z]} intensity={7} distance={6} color="#ffcf8a" />
        )),
      )}
    </group>
  );
}

/* ───────────────────────── Galaxy Raider: the observatory ───────────────────────── */

function StarDome() {
  const stars = useMemo(
    () =>
      makeCanvasTexture(
        (ctx, s) => {
          ctx.fillStyle = "#03040c";
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 1400; i++) {
            const b = ((i * 7919) % 100) / 100;
            ctx.fillStyle = `rgba(255,${230 + ((i * 13) % 25)},${200 + ((i * 29) % 55)},${0.3 + b * 0.7})`;
            const r = b > 0.97 ? 2 : 1;
            ctx.fillRect((i * 9973) % s, (i * 7907) % s, r, r);
          }
        },
        [3, 2],
        1024,
      ),
    [],
  );
  return (
    <mesh position={[0, 0, -1]}>
      <sphereGeometry args={[16, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshBasicMaterial map={stars} side={THREE.BackSide} fog={false} />
    </mesh>
  );
}

function Planets({ reduced }: RoomProps) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!reduced && group.current) group.current.rotation.y += dt * 0.06;
  });
  return (
    <group ref={group} position={[0.5, 0, -4.5]}>
      {[
        { p: [3.4, 6.4, 0], r: 0.7, c: "#f2a27a" },
        { p: [-3, 6.9, 1.2], r: 0.45, c: "#e2413a" },
        { p: [0.6, 6.1, -2.6], r: 0.95, c: "#3fb6a8", ring: true },
      ].map(({ p, r, c, ring }) => (
        <group key={c} position={p as [number, number, number]}>
          <mesh>
            <sphereGeometry args={[r, 32, 32]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.35} roughness={0.6} />
          </mesh>
          {ring && (
            <mesh rotation={[1.2, 0.2, 0]}>
              <torusGeometry args={[r * 1.6, 0.05, 8, 64]} />
              <meshStandardMaterial color="#d9c9a3" emissive="#d9c9a3" emissiveIntensity={0.3} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function Observatory({ reduced }: RoomProps) {
  return (
    <group>
      <Atmosphere fog="#03040c" far={40} />
      <RoomShell floor="concrete" wall="#151a2b" trim={GOLD} open />
      <StarDome />
      <Planets reduced={reduced} />
      <RoomTitle name="Galaxy Raider Remake" line="A 2020 team game, rebuilt in 3D with AI" setting="The Observatory" y={3.7} />
      <RoomArt slug="galaxy-raider-remake" y={2.2} height={1} x={-4.6} />
      {/* brass telescope on a tripod */}
      <group position={[2.6, 0, -1.5]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.35, 0.65, Math.sin(a) * 0.35]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]}>
              <cylinderGeometry args={[0.03, 0.03, 1.4, 8]} />
              <meshStandardMaterial color="#3a2a1a" roughness={0.6} />
            </mesh>
          );
        })}
        <mesh position={[0, 1.6, 0]} rotation={[0.2, 0.4, 0.9]}>
          <cylinderGeometry args={[0.16, 0.24, 2.4, 24]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      <pointLight position={[0, 3, 1]} intensity={5} distance={14} color="#9fb4ff" />
      <CeilingSpot position={[0, 6.5, -5.5]} intensity={16} color="#cfd8ff" />
    </group>
  );
}

/* ───────────────────────── Project NRC: the screening room ───────────────────────── */

function TvWall({ reduced }: RoomProps) {
  const same = useMemo(
    () =>
      makeCanvasTexture((ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, s, s);
        g.addColorStop(0, "#3c4250");
        g.addColorStop(1, "#1b1f27");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.beginPath();
        ctx.moveTo(s * 0.42, s * 0.3);
        ctx.lineTo(s * 0.62, s * 0.42);
        ctx.lineTo(s * 0.42, s * 0.54);
        ctx.fill();
        ctx.font = "600 22px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("SAME TIPS", s / 2, s * 0.72);
        ctx.fillText("NEW THUMBNAIL", s / 2, s * 0.82);
      }, [1, 1]),
    [],
  );
  const worth = useMemo(
    () =>
      makeCanvasTexture((ctx, s) => {
        ctx.fillStyle = "#3a2a08";
        ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = "#ffd27a";
        ctx.beginPath();
        ctx.moveTo(s * 0.42, s * 0.28);
        ctx.lineTo(s * 0.62, s * 0.4);
        ctx.lineTo(s * 0.42, s * 0.52);
        ctx.fill();
        ctx.font = "700 24px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("WORTH", s / 2, s * 0.72);
        ctx.fillText("WATCHING", s / 2, s * 0.83);
      }, [1, 1]),
    [],
  );
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  useFrame(({ clock }) => {
    if (reduced) return;
    mats.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = 0.75 + Math.sin(clock.elapsedTime * 7 + i * 1.7) * 0.06;
    });
  });
  const cols = 4;
  const rows = 3;
  const special = 6; // the one screen worth watching
  return (
    <group position={[0.6, 0, BACK + 0.12]}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = (c - (cols - 1) / 2) * 1.75;
        const y = 1.5 + r * 1.2;
        const isWorth = i === special;
        return (
          <group key={i} position={[x, y, 0]}>
            <mesh position={[0, 0, -0.05]}>
              <boxGeometry args={[1.62, 1.05, 0.12]} />
              <meshStandardMaterial color={isWorth ? GOLD : "#16161b"} metalness={isWorth ? 0.8 : 0.3} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[1.45, 0.9]} />
              <meshStandardMaterial
                ref={(m) => {
                  mats.current[i] = m;
                }}
                map={isWorth ? worth : same}
                emissiveMap={isWorth ? worth : same}
                emissive="white"
                emissiveIntensity={0.75}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
      <pointLight position={[0, 2.7, 1.5]} intensity={5} distance={7} color="#9fb0ff" />
    </group>
  );
}

function ScreeningRoom({ reduced }: RoomProps) {
  return (
    <group>
      <Atmosphere fog="#07050a" />
      <RoomShell floor="carpet" wall="#140e16" trim={GOLD} />
      <TvWall reduced={reduced} />
      <Sign
        position={[0.6, 5.25, BACK + 0.02]}
        width={6.4}
        canvas={[1600, 260]}
        lines={[
          { text: "PROJECT NRC  ·  NO REPEAT CONTENT", size: 84, color: "#f3d28c", spacing: 8 },
          { text: "COMING SOON  ·  LEVEL 1  ·  THE SCREENING ROOM", size: 44, color: "#c9a46a", spacing: 8 },
        ]}
      />
      <RoomArt slug="project-nrc" y={2.6} height={1.3} x={-5.6} />
      {/* three rows of velvet seats */}
      {[-0.8, 0.9].map((z) =>
        [-3, -1.5, 0, 1.5, 3].map((x) => (
          <group key={`${x}${z}`} position={[x + 0.6, 0, z]}>
            <mesh position={[0, 0.25, 0]}>
              <boxGeometry args={[1.1, 0.3, 0.8]} />
              <meshStandardMaterial color="#6b1220" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.6, 0.34]}>
              <boxGeometry args={[1.1, 0.6, 0.14]} />
              <meshStandardMaterial color="#6b1220" roughness={0.9} />
            </mesh>
          </group>
        )),
      )}
      <CeilingSpot position={[-5.6, 5.9, -5.5]} intensity={8} />
    </group>
  );
}

/** Every project room, keyed by the project's slug. */
export const ROOM_SCENES: Record<string, ComponentType<RoomProps>> = {
  "crc-event-management": Ballroom,
  "3abn-pools": Terrace,
  zbk26: Rooftop,
  preonlyi: Library,
  "galaxy-raider-remake": Observatory,
  "project-nrc": ScreeningRoom,
};
