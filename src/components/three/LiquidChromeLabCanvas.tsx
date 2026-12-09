import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { ProjectItem, PROJECTS } from '../../data/resume';

const RED = '#ff1e38';

const POD_BARRELS = [
  {
    label: 'PYTHON',
    sub: 'FASTAPI · AI',
    fact: 'PYTHON // FastAPI · Async Workers · 19 Pytest Suites',
    accent: '#38bdf8',
  },
  {
    label: 'NODE.JS',
    sub: 'EXPRESS · REDIS',
    fact: 'NODE.JS // Express · BullMQ Queues · WebRTC P2P',
    accent: '#a855f7',
  },
  {
    label: 'RAG',
    sub: 'PGVECTOR · RRF',
    fact: 'HYBRID RAG // BGE Embeddings + PostgreSQL FTS (RRF)',
    accent: '#38bdf8',
  },
  {
    label: 'LANGGRAPH',
    sub: '7-NODE AGENTS',
    fact: 'LANGGRAPH // 7-Node Checkpoints + Human Approval Gate',
    accent: '#ff4d6d',
  },
  {
    label: 'REACT',
    sub: 'TS · NEXT.JS',
    fact: 'REACT // TypeScript · Next.js · Three.js · Tailwind',
    accent: '#38bdf8',
  },
  {
    label: 'DOCKER',
    sub: 'POSTGRES · CI',
    fact: 'DOCKER // 6-Service Compose · Redis · PostgreSQL',
    accent: '#a855f7',
  },
] as const;

function createBarrelLabelTexture(label: string, sub: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw twice (0.25 and 0.75 around circumference) so label is crisp from every side
    [256, 768].forEach((cx) => {
      const boxW = 390;
      const boxH = 152;
      const bx = cx - boxW / 2;
      const by = (canvas.height - boxH) / 2;

      // Subtle translucent dark pill backing so text stays ultra legible over plasma glow
      ctx.fillStyle = 'rgba(5, 4, 9, 0.58)';
      ctx.fillRect(bx, by, boxW, boxH);

      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(bx, by, boxW, boxH);

      // Corner accent ticks
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 58px "Space Grotesk", Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 8;
      ctx.fillText(label, cx, 108);

      ctx.fillStyle = accent;
      ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.shadowBlur = 4;
      ctx.fillText(sub, cx, 166);
      ctx.shadowBlur = 0;
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function dampFactor(lambda: number, delta: number) {
  return 1 - Math.exp(-lambda * Math.min(delta, 0.05));
}

/* -------------------------------------------------------------------------- */
/*  GLSL Shaders                                                              */
/* -------------------------------------------------------------------------- */
const PLASMA_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLASMA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndotv = abs(dot(N, V));

    float wave1 = sin(vUv.x * 22.0 - uTime * uSpeed) * 0.5 + 0.5;
    float wave2 = cos(vUv.y * 12.0 + vUv.x * 8.0 + uTime * (uSpeed * 0.55)) * 0.5 + 0.5;
    float energy = mix(0.7, 1.25, wave1 * 0.65 + wave2 * 0.35);

    vec3 col = mix(uColorOuter, uColorInner, pow(ndotv, 1.45)) * energy;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const HALO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float rim = pow(1.0 - abs(dot(N, V)), 2.2);
    gl_FragColor = vec4(uColor, rim * uIntensity);
  }
`;

const LIQUID_FILL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOffset;
  uniform vec3 uColorDeep;
  uniform vec3 uColorBright;
  uniform vec3 uColorCrest;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndotv = abs(dot(N, V));

    float cycle = fract(uTime * (0.14 * uSpeed) + uOffset);
    float fillLevel = clamp(cycle * 1.28, 0.0, 1.0);

    float ripple = sin(vUv.y * 18.0 + uTime * 4.5) * 0.018;
    float posAlongPipe = vUv.x + ripple;

    float filled = 1.0 - smoothstep(fillLevel - 0.045, fillLevel + 0.015, posAlongPipe);
    float crest = exp(-pow((posAlongPipe - fillLevel) * 26.0, 2.0));

    float flow = sin(vUv.x * 32.0 - uTime * 5.2 * uSpeed + vUv.y * 8.0) * 0.5 + 0.5;
    float shimmer = pow(flow, 2.0) * 0.38;

    vec3 liquidCol = mix(uColorDeep, uColorBright, pow(ndotv, 1.1) + shimmer);
    liquidCol = mix(liquidCol, uColorCrest, crest * 0.9);

    vec3 emptyPipe = uColorDeep * 0.14 * (0.25 + 0.45 * (1.0 - ndotv));
    vec3 finalCol = mix(emptyPipe, liquidCol * 1.38, filled);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

const ORBITAL_RUSH_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOffset;
  uniform vec3 uColorDeep;
  uniform vec3 uColorMid;
  uniform vec3 uColorCrest;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndotv = abs(dot(N, V));

    float phase = vUv.x * 12.5663706 - uTime * (3.2 * uSpeed) + uOffset * 6.2831853;
    float surge = pow(sin(phase) * 0.5 + 0.5, 2.2);
    float secondary = pow(cos(phase * 2.0 + vUv.y * 4.0) * 0.5 + 0.5, 3.0) * 0.35;
    float intensity = clamp(surge + secondary, 0.0, 1.0);

    vec3 col = mix(uColorDeep, uColorMid, intensity * 0.85 + pow(ndotv, 1.4) * 0.25);
    col = mix(col, uColorCrest, pow(intensity, 2.5) * (0.55 + 0.45 * ndotv));

    gl_FragColor = vec4(col * 1.42, 1.0);
  }
`;

const STARDUST_VERT = /* glsl */ `
  uniform float uTime;
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aPhase) * 0.28;
    pos.x += cos(uTime * 0.25 + aPhase * 1.3) * 0.22;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.6 + aPhase * 3.0);
    gl_PointSize = aScale * twinkle * (140.0 / max(-mvPos.z, 1.0));
    vAlpha = clamp(1.0 - (-mvPos.z / 30.0), 0.12, 0.85) * twinkle;
  }
`;

const STARDUST_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.6);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function usePlasmaMaterial(speed = 3.2, inner = '#ffe4e6', outer = '#ff1e38') {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: speed },
          uColorInner: { value: new THREE.Color(inner) },
          uColorOuter: { value: new THREE.Color(outer) },
        },
        vertexShader: PLASMA_VERT,
        fragmentShader: PLASMA_FRAG,
      }),
    [speed, inner, outer]
  );
}

function useHaloMaterial(color = '#ff1e38', intensity = 0.42) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
        },
        vertexShader: PLASMA_VERT,
        fragmentShader: HALO_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
      }),
    [color, intensity]
  );
}

/* -------------------------------------------------------------------------- */
/*  Reusable Window Drag Helper Hook                                          */
/* -------------------------------------------------------------------------- */
function useDragOrbit(initialY = 0, initialX = 0) {
  const drag = useRef({
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    velY: 0,
    velX: 0,
    rotY: initialY,
    rotX: initialX,
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!drag.current.dragging) return;
      const dx = e.clientX - drag.current.lastX;
      const dy = e.clientY - drag.current.lastY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.current.moved = true;
      drag.current.velY = dx * 0.011;
      drag.current.velX = dy * 0.011;
      drag.current.rotY += dx * 0.011;
      drag.current.rotX = THREE.MathUtils.clamp(drag.current.rotX + dy * 0.011, -1.25, 1.25);
      drag.current.lastX = e.clientX;
      drag.current.lastY = e.clientY;
    };
    const onUp = () => {
      if (drag.current.dragging) {
        drag.current.dragging = false;
        document.body.style.cursor = 'auto';
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return drag;
}

/* -------------------------------------------------------------------------- */
/*  Drifting GLSL Bokeh Stardust Field                                        */
/* -------------------------------------------------------------------------- */
const CosmicStardustField = memo(function CosmicStardustField() {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, colors, scales, phases } = useMemo(() => {
    const count = 260;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const scl = new Float32Array(count);
    const phs = new Float32Array(count);

    const palette = [
      new THREE.Color('#c084fc'),
      new THREE.Color('#f8fafc'),
      new THREE.Color('#fda4af'),
      new THREE.Color('#93c5fd'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 34;
      pos[i3 + 1] = (Math.random() - 0.5) * 22;
      pos[i3 + 2] = -7 - Math.random() * 19;

      const c = palette[i % palette.length];
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
      scl[i] = 0.6 + Math.random() * 2.0;
      phs[i] = Math.random() * Math.PI * 2;
    }

    return { positions: pos, colors: col, scales: scl, phases: phs };
  }, []);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.copy(camera.position);
      groupRef.current.quaternion.copy(camera.quaternion);
    }
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <group ref={groupRef}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-aColor" count={colors.length / 3} array={colors} itemSize={3} />
          <bufferAttribute attach="attributes-aScale" count={scales.length} array={scales} itemSize={1} />
          <bufferAttribute attach="attributes-aPhase" count={phases.length} array={phases} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial
          ref={matRef}
          vertexShader={STARDUST_VERT}
          fragmentShader={STARDUST_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
});

/* -------------------------------------------------------------------------- */
/*  3D INTERACTIVE MINI-GAME LAYER                                            */
/* -------------------------------------------------------------------------- */
const ORB_COLORS = ['#38bdf8', '#a855f7', '#ff1e38', '#facc15'] as const;

function EnergyTargetOrb({
  index,
  center,
  onHit,
}: {
  index: number;
  center: [number, number, number];
  onHit: (points: number) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const state = useRef({
    angle: (index / 5) * Math.PI * 2,
    radius: 1.9 + (index % 3) * 0.75,
    speed: (index % 2 === 0 ? 1 : -1) * (0.65 + (index % 3) * 0.25),
    yAmp: 0.7 + (index % 2) * 0.65,
    hitScale: 1,
    colorIdx: index % 4,
  });
  const [colorIdx, setColorIdx] = useState(index % 4);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const s = state.current;
    s.angle += s.speed * dt;
    s.hitScale = THREE.MathUtils.lerp(s.hitScale, 1, dampFactor(9, dt));

    if (meshRef.current) {
      meshRef.current.position.set(
        center[0] + Math.cos(s.angle) * s.radius,
        center[1] + Math.sin(t * 1.4 + index) * s.yAmp,
        center[2] + Math.sin(s.angle) * (s.radius * 0.6)
      );
      meshRef.current.rotation.y += dt * 2.2;
      meshRef.current.rotation.x += dt * 1.4;
      meshRef.current.scale.setScalar(s.hitScale);
    }
    if (ringRef.current && meshRef.current) {
      ringRef.current.position.copy(meshRef.current.position);
      ringRef.current.rotation.z += dt * 3.0;
    }
  });

  const col = ORB_COLORS[colorIdx];

  return (
    <group>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          const pts = state.current.colorIdx === 3 ? 250 : 100;
          state.current.hitScale = 1.95;
          state.current.angle += 1.8 + Math.random() * 2.2;
          state.current.radius = 1.6 + Math.random() * 1.9;
          const nextColor = Math.floor(Math.random() * 4);
          state.current.colorIdx = nextColor;
          setColorIdx(nextColor);
          onHit(pts);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'crosshair';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <icosahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color="#ffffff" emissive={col} emissiveIntensity={2.6} roughness={0.1} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.42, 0.025, 8, 24]} />
        <meshBasicMaterial color={col} transparent opacity={0.75} />
      </mesh>
    </group>
  );
}

const ReactorGameTargets = memo(function ReactorGameTargets({
  active,
  activeStage,
  onScoreHit,
}: {
  active: boolean;
  activeStage: number;
  onScoreHit: (points: number) => void;
}) {
  if (!active) return null;

  const center: [number, number, number] =
    activeStage === 0
      ? [1.4, 0.0, 0.5]
      : activeStage === 1
        ? [0.0, -14.0, -8.5]
        : activeStage === 2
          ? [0.0, -27.8, -20.5]
          : [0.0, -44.0, -42.0];

  return (
    <group>
      {[0, 1, 2, 3, 4].map((idx) => (
        <EnergyTargetOrb
          key={`${activeStage}-${idx}`}
          index={idx}
          center={center}
          onHit={onScoreHit}
        />
      ))}
    </group>
  );
});

/* -------------------------------------------------------------------------- */
/*  STAGE 01 (HERO): Refined Chrome Orbital Core w/ Blue & Purple Liquid      */
/* -------------------------------------------------------------------------- */
const OrbitalSculpture = memo(function OrbitalSculpture({
  mouseRef,
  scrollRef,
  onSelectPodFact,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
  onSelectPodFact: (fact: string) => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const innerSpinRef = useRef<THREE.Group>(null);
  const beaconRingRef = useRef<THREE.Group>(null);
  const [overdrive, setOverdrive] = useState(false);
  const [activePod, setActivePod] = useState<number | null>(null);
  const drag = useDragOrbit(-0.38, 0.22);

  const plasmaMat = usePlasmaMaterial(3.2, '#ffe4e6', '#ff1e38');
  const haloMat = useHaloMaterial('#ff1e38', 0.42);

  // Mix of Electric Purple and Ice-Cyan Blue rushing liquid pipes
  const orbitalLiquidMats = useMemo(
    () =>
      [
        { offset: 0.0, cyan: false },
        { offset: 0.25, cyan: true },
        { offset: 0.5, cyan: false },
        { offset: 0.75, cyan: true },
        { offset: 0.9, cyan: false },
      ].map(
        ({ offset, cyan }) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uTime: { value: 0 },
              uSpeed: { value: 1.0 },
              uOffset: { value: offset },
              uColorDeep: {
                value: cyan
                  ? new THREE.Color(0.02, 0.24, 0.75)
                  : new THREE.Color(0.2, 0.03, 0.38),
              },
              uColorMid: {
                value: cyan
                  ? new THREE.Color(0.0, 0.78, 1.0)
                  : new THREE.Color(0.68, 0.25, 1.0),
              },
              uColorCrest: {
                value: cyan
                  ? new THREE.Color(0.82, 0.97, 1.0)
                  : new THREE.Color(0.96, 0.84, 1.0),
              },
            },
            vertexShader: PLASMA_VERT,
            fragmentShader: ORBITAL_RUSH_FRAG,
            transparent: false,
            depthWrite: true,
          })
      ),
    []
  );

  const ribbons = useMemo(() => {
    const configs = [
      { rx: 2.3, ry: 1.32, rz: 0.44, rot: [0.35, 0.25, 0.2], tube: 0.086, cyan: false },
      { rx: 2.55, ry: 1.46, rz: 0.52, rot: [-0.45, 0.65, -0.35], tube: 0.082, cyan: true },
      { rx: 2.08, ry: 1.15, rz: 0.56, rot: [0.85, -0.3, 0.5], tube: 0.072, cyan: false },
      { rx: 2.8, ry: 1.65, rz: 0.34, rot: [0.15, -0.8, -0.2], tube: 0.07, cyan: true },
      { rx: 1.72, ry: 0.94, rz: 0.38, rot: [-0.75, -0.45, 0.8], tube: 0.068, cyan: false },
    ];

    return configs.map((c) => {
      const pts: THREE.Vector3[] = [];
      const segs = 36;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * c.rx,
            Math.sin(a) * c.ry,
            Math.sin(a * 2) * c.rz
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts, true);
      const collarPts = [0.18, 0.68].map((u) => {
        const pos = curve.getPointAt(u);
        const dir = curve.getTangentAt(u).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        return { pos, quat };
      });
      return {
        liquidGeo: new THREE.TubeGeometry(curve, 64, c.tube * 0.72, 12, true),
        sheathGeo: new THREE.TubeGeometry(curve, 64, c.tube, 12, true),
        rot: c.rot as [number, number, number],
        cyan: c.cyan,
        collars: collarPts,
      };
    });
  }, []);

  const barrelTextures = useMemo(
    () => POD_BARRELS.map((b) => createBarrelLabelTexture(b.label, b.sub, b.accent)),
    []
  );

  const pods = useMemo(
    () => [
      { pos: [-1.4, 0.35, 0.82] as [number, number, number], rot: [0.3, 0.2, 1.1] as [number, number, number], r: 0.38, len: 0.46 },
      { pos: [1.5, -0.52, 0.68] as [number, number, number], rot: [-0.2, 0.4, 0.7] as [number, number, number], r: 0.42, len: 0.5 },
      { pos: [0.42, 1.32, 0.25] as [number, number, number], rot: [0.4, -0.3, 1.3] as [number, number, number], r: 0.35, len: 0.42 },
      { pos: [-0.52, -1.22, -0.38] as [number, number, number], rot: [-0.4, 0.2, 0.9] as [number, number, number], r: 0.4, len: 0.46 },
      { pos: [0.92, 0.38, -1.05] as [number, number, number], rot: [0.2, 0.7, 0.5] as [number, number, number], r: 0.36, len: 0.44 },
      { pos: [-1.05, 0.92, -0.82] as [number, number, number], rot: [-0.3, -0.5, 1.2] as [number, number, number], r: 0.32, len: 0.38 },
    ],
    []
  );

  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;
    const isVisible = scrollRef.current < 0.36;
    rootRef.current.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    plasmaMat.uniforms.uTime.value = t;
    const speed = overdrive ? 2.1 : 1.0;

    for (let i = 0; i < orbitalLiquidMats.length; i++) {
      orbitalLiquidMats[i].uniforms.uTime.value = t;
      orbitalLiquidMats[i].uniforms.uSpeed.value = speed;
    }

    if (!drag.current.dragging) {
      drag.current.rotY += drag.current.velY;
      drag.current.rotX = THREE.MathUtils.clamp(drag.current.rotX + drag.current.velX, -1.25, 1.25);
      drag.current.velY *= Math.pow(0.08, dt);
      drag.current.velX *= Math.pow(0.08, dt);
    }

    const df = dampFactor(8, dt);
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      drag.current.rotY + mouseRef.current.x * 0.2 + Math.sin(t * 0.2) * 0.06,
      df
    );
    rootRef.current.rotation.x = THREE.MathUtils.lerp(
      rootRef.current.rotation.x,
      drag.current.rotX - mouseRef.current.y * 0.14,
      df
    );

    if (innerSpinRef.current) {
      innerSpinRef.current.rotation.z += dt * 0.28 * speed;
      innerSpinRef.current.rotation.x += dt * 0.14 * speed;
    }
    if (beaconRingRef.current) {
      beaconRingRef.current.rotation.z -= dt * 0.22 * speed;
    }
  });

  return (
    <group
      ref={rootRef}
      position={[1.95, 0.05, 0.0]}
      scale={1.06}
      onPointerDown={(e) => {
        e.stopPropagation();
        drag.current.dragging = true;
        drag.current.moved = false;
        drag.current.lastX = e.clientX;
        drag.current.lastY = e.clientY;
        document.body.style.cursor = 'grabbing';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!drag.current.moved) setOverdrive((v) => !v);
      }}
      onPointerOver={() => {
        if (!drag.current.dragging) document.body.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        if (!drag.current.dragging) document.body.style.cursor = 'auto';
      }}
    >
      {/* Smooth Rounded Central Capsule Core + Polished Silver-Chrome Collars */}
      <group ref={innerSpinRef}>
        <mesh material={plasmaMat}>
          <capsuleGeometry args={[0.52, 0.62, 16, 36]} />
        </mesh>
        <mesh material={haloMat} scale={1.15}>
          <capsuleGeometry args={[0.52, 0.62, 12, 28]} />
        </mesh>
        {[-0.36, 0, 0.36].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.58, 0.048, 12, 48]} />
            <meshStandardMaterial color="#e2e8f0" metalness={1} roughness={0.07} envMapIntensity={2.0} />
          </mesh>
        ))}
        {/* Electric Sky-Cyan Core Equator Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.68, 0.018, 10, 48]} />
          <meshStandardMaterial color="#38bdf8" emissive="#00b4ff" emissiveIntensity={2.2} />
        </mesh>
      </group>

      {/* Outer Telemetry Micro-Beacon Ring */}
      <group ref={beaconRingRef} rotation={[0.55, -0.4, 0.25]}>
        <mesh>
          <torusGeometry args={[3.15, 0.014, 8, 64]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.38} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, idx) => (
          <mesh key={idx} position={[Math.cos(ang) * 3.15, Math.sin(ang) * 3.15, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#a855f7' : '#38bdf8'}
              emissive={idx % 2 === 0 ? '#a855f7' : '#00b4ff'}
              emissiveIntensity={2.4}
            />
          </mesh>
        ))}
      </group>

      {/* Orbital Pipes: Cyan-Blue + Purple Rushing Liquid Inside Glass Sheaths + Silver-Chrome Clamps */}
      {ribbons.map((r, idx) => (
        <group key={idx} rotation={r.rot}>
          <mesh geometry={r.liquidGeo} material={orbitalLiquidMats[idx]} renderOrder={1} />
          <mesh geometry={r.sheathGeo} renderOrder={2}>
            <meshStandardMaterial
              color={r.cyan ? '#bae6fd' : '#e9d5ff'}
              metalness={0.95}
              roughness={0.07}
              transparent
              opacity={0.3}
              depthWrite={false}
              envMapIntensity={2.0}
            />
          </mesh>
          {r.collars.map((c, cIdx) => (
            <mesh key={cIdx} position={c.pos} quaternion={c.quat}>
              <cylinderGeometry args={[0.115, 0.115, 0.16, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={1} roughness={0.08} envMapIntensity={2.0} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Smooth Pinch-Free Capsule Pods + Tech Stack Barrel Labels + Chrome End-Caps */}
      {pods.map((p, idx) => {
        const isSelected = activePod === idx;
        const barrel = POD_BARRELS[idx];
        return (
          <group key={idx} position={p.pos} rotation={p.rot} scale={isSelected ? 1.14 : 1}>
            <mesh
              material={plasmaMat}
              onClick={(e) => {
                e.stopPropagation();
                if (!drag.current.moved) {
                  setActivePod(idx);
                  onSelectPodFact(barrel.fact);
                }
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
            >
              <capsuleGeometry args={[p.r, p.len, 14, 28]} />
            </mesh>
            {/* Etched Tech Stack Label Band wrapped seamlessly around the barrel waist */}
            <mesh rotation={[0, -0.45, 0]} renderOrder={3}>
              <cylinderGeometry args={[p.r * 1.032, p.r * 1.032, p.len * 0.94, 32, 1, true]} />
              <meshBasicMaterial
                map={barrelTextures[idx]}
                transparent
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>
            <mesh scale={1.15} material={haloMat}>
              <capsuleGeometry args={[p.r, p.len, 10, 20]} />
            </mesh>
            {[-p.len * 0.55, p.len * 0.55].map((yOff, cIdx) => (
              <mesh key={cIdx} position={[0, yOff, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[p.r * 0.98, 0.04, 10, 32]} />
                <meshStandardMaterial color="#cbd5e1" metalness={1} roughness={0.08} envMapIntensity={2.0} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
});

/* -------------------------------------------------------------------------- */
/*  STAGE 02 (PROJECTS): Rotatable Globe + Clickable Blue Pipes               */
/* -------------------------------------------------------------------------- */
const QUADRANT_TILTS: Array<[number, number]> = [
  [-0.45, -0.32], // 0: Top-Left (BreakMyAPI)
  [0.45, -0.32],  // 1: Top-Right (PrepAI)
  [-0.45, 0.32],  // 2: Bottom-Left (CabShare)
  [0.45, 0.32],   // 3: Bottom-Right (PlaylistHub)
];

const NeuralConduitJunction = memo(function NeuralConduitJunction({
  pulseSpeed,
  globeSpinCommand,
  activeProjectIndex,
  onPulseClick,
  onSelectPipeProject,
  scrollRef,
}: {
  pulseSpeed: number;
  globeSpinCommand: { yaw: number; pitch: number };
  activeProjectIndex: number;
  onPulseClick: () => void;
  onSelectPipeProject: (project: ProjectItem) => void;
  scrollRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const globeRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);

  const drag = useDragOrbit(0, 0);
  const plasmaMat = usePlasmaMaterial(pulseSpeed, '#ffe4e6', '#ff1e38');
  const blueHaloMat = useHaloMaterial('#00b4ff', 0.32);

  const liquidMats = useMemo(
    () =>
      [0.0, 0.06, 0.03, 0.09].map(
        (offset) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uTime: { value: 0 },
              uSpeed: { value: 1.0 },
              uOffset: { value: offset },
              uColorDeep: { value: new THREE.Color(0.02, 0.32, 0.92) },
              uColorBright: { value: new THREE.Color(0.0, 0.78, 1.0) },
              uColorCrest: { value: new THREE.Color(0.78, 0.97, 1.0) },
            },
            vertexShader: PLASMA_VERT,
            fragmentShader: LIQUID_FILL_FRAG,
            transparent: false,
            depthWrite: true,
          })
      ),
    []
  );

  useEffect(() => {
    drag.current.rotY += globeSpinCommand.yaw;
    drag.current.rotX = THREE.MathUtils.clamp(drag.current.rotX + globeSpinCommand.pitch, -1.25, 1.25);
  }, [globeSpinCommand, drag]);

  const globeNodes = useMemo(() => {
    const pts: [number, number, number][] = [];
    const count = 14;
    const phi = (1 + Math.sqrt(5)) / 2;
    const r = 0.76;
    for (let i = 0; i < count; i++) {
      const theta = (2 * Math.PI * i) / phi;
      const polar = Math.acos(1 - (2 * (i + 0.5)) / count);
      pts.push([
        r * Math.sin(polar) * Math.cos(theta),
        r * Math.sin(polar) * Math.sin(theta),
        r * Math.cos(polar),
      ]);
    }
    return pts;
  }, []);

  const conduits = useMemo(() => {
    const curves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.65, 0.65, 0.0),
        new THREE.Vector3(-2.3, 2.0, -0.3),
        new THREE.Vector3(-5.0, 4.2, -0.9),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.65, 0.65, 0.0),
        new THREE.Vector3(2.3, 2.0, 0.3),
        new THREE.Vector3(5.0, 4.2, 0.7),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.65, -0.65, 0.0),
        new THREE.Vector3(-2.3, -2.0, 0.3),
        new THREE.Vector3(-5.0, -4.2, 0.8),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.65, -0.65, 0.0),
        new THREE.Vector3(2.3, -2.0, -0.3),
        new THREE.Vector3(5.0, -4.2, -0.6),
      ]),
    ];

    return curves.map((c) => ({
      liquidGeo: new THREE.TubeGeometry(c, 44, 0.148, 12, false),
      glassGeo: new THREE.TubeGeometry(c, 36, 0.195, 12, false),
      haloGeo: new THREE.TubeGeometry(c, 30, 0.23, 8, false),
      collarPosA: c.getPointAt(0.24),
      collarDirA: c.getTangentAt(0.24),
      collarPosB: c.getPointAt(0.66),
      collarDirB: c.getTangentAt(0.66),
    }));
  }, []);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const isVisible = scrollRef.current > 0.06 && scrollRef.current < 0.65;
    groupRef.current.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    plasmaMat.uniforms.uTime.value = t;
    const speedMul = pulseSpeed > 4 ? 1.85 : 1.0;

    for (let i = 0; i < liquidMats.length; i++) {
      const isFocusedPipe = i === activeProjectIndex;
      liquidMats[i].uniforms.uTime.value = t;
      liquidMats[i].uniforms.uSpeed.value = isFocusedPipe ? speedMul * 1.65 : speedMul * 0.85;
    }

    if (!drag.current.dragging) {
      drag.current.rotY += drag.current.velY;
      drag.current.rotX = THREE.MathUtils.clamp(drag.current.rotX + drag.current.velX, -1.25, 1.25);
      drag.current.velY *= Math.pow(0.08, dt);
      drag.current.velX *= Math.pow(0.08, dt);
    }

    const tilt = QUADRANT_TILTS[activeProjectIndex] ?? [0, 0];
    const df = dampFactor(8, dt);
    if (globeRef.current) {
      globeRef.current.rotation.y = THREE.MathUtils.lerp(
        globeRef.current.rotation.y,
        drag.current.rotY + tilt[0] + t * 0.14 * speedMul,
        df
      );
      globeRef.current.rotation.x = THREE.MathUtils.lerp(
        globeRef.current.rotation.x,
        drag.current.rotX + tilt[1],
        df
      );
    }
    if (ringARef.current) ringARef.current.rotation.z += dt * 0.35 * speedMul;
    if (ringBRef.current) ringBRef.current.rotation.z -= dt * 0.28 * speedMul;
    if (ringCRef.current) ringCRef.current.rotation.x += dt * 0.25 * speedMul;
  });

  return (
    <group ref={groupRef} position={[0.0, -14.0, -9.0]}>
      <group
        ref={globeRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          drag.current.dragging = true;
          drag.current.moved = false;
          drag.current.lastX = e.clientX;
          drag.current.lastY = e.clientY;
          document.body.style.cursor = 'grabbing';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!drag.current.moved) onPulseClick();
        }}
        onPointerOver={() => {
          if (!drag.current.dragging) document.body.style.cursor = 'grab';
        }}
        onPointerOut={() => {
          if (!drag.current.dragging) document.body.style.cursor = 'auto';
        }}
      >
        <mesh visible={false}>
          <sphereGeometry args={[1.3, 10, 10]} />
          <meshBasicMaterial />
        </mesh>
        <mesh material={plasmaMat}>
          <icosahedronGeometry args={[0.42, 2]} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.66, 2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={1} roughness={0.08} wireframe envMapIntensity={2.0} />
        </mesh>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rotY, idx) => (
          <mesh key={idx} rotation={[0, rotY, 0]}>
            <torusGeometry args={[0.74, 0.025, 8, 40]} />
            <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.06} envMapIntensity={2.0} />
          </mesh>
        ))}
        {globeNodes.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#38bdf8' : RED}
              emissive={idx % 2 === 0 ? '#00b4ff' : RED}
              emissiveIntensity={2.2}
            />
          </mesh>
        ))}
      </group>

      <mesh ref={ringARef} rotation={[0.45, 0.35, 0]}>
        <torusGeometry args={[0.96, 0.048, 10, 44]} />
        <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.07} envMapIntensity={2.0} />
      </mesh>
      <mesh ref={ringBRef} rotation={[-0.65, 0.4, 0.2]}>
        <torusGeometry args={[1.14, 0.032, 10, 44]} />
        <meshStandardMaterial color="#38bdf8" emissive="#00b4ff" emissiveIntensity={1.6} />
      </mesh>
      <mesh ref={ringCRef} rotation={[0.15, -0.7, 0.5]}>
        <torusGeometry args={[1.28, 0.022, 8, 44]} />
        <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={1.5} />
      </mesh>

      {conduits.map((c, idx) => {
        const qA = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          c.collarDirA.clone().normalize()
        );
        const qB = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          c.collarDirB.clone().normalize()
        );
        const linkedProject = PROJECTS[idx];
        return (
          <group
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              if (linkedProject) onSelectPipeProject(linkedProject);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            <mesh geometry={c.liquidGeo} material={liquidMats[idx]} renderOrder={1} />
            <mesh geometry={c.glassGeo} renderOrder={2}>
              <meshStandardMaterial
                color="#93c5fd"
                metalness={0.85}
                roughness={0.1}
                transparent
                opacity={0.18}
                depthWrite={false}
                envMapIntensity={1.8}
              />
            </mesh>
            <mesh geometry={c.haloGeo} material={blueHaloMat} renderOrder={3} />
            <mesh position={c.collarPosA} quaternion={qA}>
              <cylinderGeometry args={[0.23, 0.23, 0.18, 12]} />
              <meshStandardMaterial color="#1f2937" metalness={1} roughness={0.1} envMapIntensity={1.8} />
            </mesh>
            <mesh position={c.collarPosB} quaternion={qB}>
              <cylinderGeometry args={[0.23, 0.23, 0.18, 12]} />
              <meshStandardMaterial color="#1f2937" metalness={1} roughness={0.1} envMapIntensity={1.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
});

/* -------------------------------------------------------------------------- */
/*  STAGE 03 (CHAMBER): Smooth Enclosed AD-07 Sci-Fi Reactor Hall             */
/* -------------------------------------------------------------------------- */
function useReactorPlateTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#09060e';
      ctx.fillRect(0, 0, 256, 96);
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 88);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 42px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AD-07', 128, 50);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

const ReactorChamber = memo(function ReactorChamber({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreAssemblyRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [purpleSurge, setPurpleSurge] = useState(false);

  const purpleMat = usePlasmaMaterial(4.6, '#f5d0fe', '#a855f7');
  const purpleHaloMat = useHaloMaterial('#a855f7', 0.48);
  const plateTex = useReactorPlateTexture();
  const drag = useDragOrbit(0, 0);

  const purpleLiquidMats = useMemo(
    () =>
      [0.0, 0.05, 0.1, 0.15, 0.2, 0.25].map(
        (offset) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uTime: { value: 0 },
              uSpeed: { value: 1.2 },
              uOffset: { value: offset },
              uColorDeep: { value: new THREE.Color(0.32, 0.05, 0.68) },
              uColorBright: { value: new THREE.Color(0.75, 0.28, 1.0) },
              uColorCrest: { value: new THREE.Color(0.98, 0.88, 1.0) },
            },
            vertexShader: PLASMA_VERT,
            fragmentShader: LIQUID_FILL_FRAG,
            transparent: false,
            depthWrite: true,
          })
      ),
    []
  );

  const bayPipes = useMemo(() => {
    const specs: Array<[number, number, number][]> = [
      [[-4.75, 2.05, 0.5], [-3.1, 2.45, 0.2], [-1.8, 2.05, 0.05], [-1.05, 1.45, 0.0]],
      [[4.75, 2.05, 0.5], [3.1, 2.45, 0.2], [1.8, 2.05, 0.05], [1.05, 1.45, 0.0]],
      [[-4.4, -2.35, 1.6], [-3.4, -0.45, 0.85], [-2.15, 0.45, 0.3], [-1.02, 0.35, 0.0]],
      [[4.4, -2.35, 1.6], [3.4, -0.45, 0.85], [2.15, 0.45, 0.3], [1.02, 0.35, 0.0]],
      [[-3.2, -2.5, 0.4], [-2.4, -1.55, 0.15], [-1.15, -1.15, 0.0]],
      [[3.2, -2.5, 0.4], [2.4, -1.55, 0.15], [1.15, -1.15, 0.0]],
    ];
    return specs.map((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      return {
        liquidGeo: new THREE.TubeGeometry(curve, 36, 0.125, 10, false),
        glassGeo: new THREE.TubeGeometry(curve, 30, 0.17, 10, false),
        haloGeo: new THREE.TubeGeometry(curve, 24, 0.205, 8, false),
        socketPos: pts[0],
        socketDir: curve.getTangentAt(0),
        endPos: pts[pts.length - 1],
        endDir: curve.getTangentAt(1),
        midPos: curve.getPointAt(0.5),
        midDir: curve.getTangentAt(0.5),
      };
    });
  }, []);

  const backRibs = useMemo(() => {
    const angles = [-0.95, -0.62, -0.31, 0, 0.31, 0.62, 0.95];
    return angles.map((a) => ({
      x: Math.sin(a) * 6.8,
      z: -Math.cos(a) * 5.2 + 0.5,
      rotY: -a,
    }));
  }, []);

  const floorSpokes = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7], []);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const isVisible = scrollRef.current > 0.36 && scrollRef.current < 0.94;
    groupRef.current.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    purpleMat.uniforms.uTime.value = t;
    const speedMul = purpleSurge ? 2.1 : 1.2;
    for (let i = 0; i < purpleLiquidMats.length; i++) {
      purpleLiquidMats[i].uniforms.uTime.value = t;
      purpleLiquidMats[i].uniforms.uSpeed.value = speedMul;
    }

    if (!drag.current.dragging) {
      drag.current.rotY += drag.current.velY;
      drag.current.velY *= Math.pow(0.08, dt);
    }
    if (coreAssemblyRef.current) {
      coreAssemblyRef.current.rotation.y = THREE.MathUtils.lerp(
        coreAssemblyRef.current.rotation.y,
        drag.current.rotY + t * (purpleSurge ? 0.45 : 0.12),
        dampFactor(10, dt)
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * (purpleSurge ? 0.7 : 0.25);
    }
  });

  return (
    <group ref={groupRef} position={[0, -28.0, -22.0]}>
      <mesh position={[0, -2.65, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 26]} />
        <meshStandardMaterial color="#040308" metalness={0.5} roughness={0.65} />
      </mesh>
      {[4.5, 6.2, 8.0].map((r, idx) => (
        <mesh key={idx} position={[0, -2.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.018, 6, 48]} />
          <meshBasicMaterial color={idx === 1 ? '#a855f7' : '#3b0764'} transparent opacity={0.45} />
        </mesh>
      ))}
      {floorSpokes.map((idx) => (
        <mesh key={idx} position={[0, -2.61, 0]} rotation={[0, (idx / 8) * Math.PI, 0]}>
          <boxGeometry args={[16, 0.01, 0.035]} />
          <meshBasicMaterial color="#6b21a8" transparent opacity={0.3} />
        </mesh>
      ))}

      {backRibs.map((rib, idx) => (
        <group key={idx} position={[rib.x, 0.3, rib.z]} rotation={[0, rib.rotY, 0]}>
          <mesh>
            <boxGeometry args={[0.55, 6.4, 0.8]} />
            <meshStandardMaterial color="#0c0814" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.42]}>
            <boxGeometry args={[0.07, 5.2, 0.04]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#a855f7' : RED} transparent opacity={0.45} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 3.1, -3.4]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.8, 0.22, 8, 36, Math.PI]} />
        <meshStandardMaterial color="#120c1c" metalness={0.85} roughness={0.3} />
      </mesh>

      {[
        { rTop: 3.6, rBot: 4.1, h: 0.26, y: -2.5 },
        { rTop: 2.6, rBot: 2.9, h: 0.28, y: -2.23 },
        { rTop: 1.75, rBot: 1.98, h: 0.34, y: -1.92 },
      ].map((tier, idx) => (
        <mesh key={idx} position={[0, tier.y, 0]}>
          <cylinderGeometry args={[tier.rTop, tier.rBot, tier.h, 30]} />
          <meshStandardMaterial color="#130d1a" metalness={0.85} roughness={0.3} envMapIntensity={1.2} />
        </mesh>
      ))}

      <mesh ref={ringRef} position={[0, -2.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.25, 0.04, 8, 40]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={purpleSurge ? 3.2 : 2.2} />
      </mesh>

      <group
        ref={coreAssemblyRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          drag.current.dragging = true;
          drag.current.moved = false;
          drag.current.lastX = e.clientX;
          drag.current.lastY = e.clientY;
          document.body.style.cursor = 'grabbing';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!drag.current.moved) setPurpleSurge((v) => !v);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!drag.current.dragging) document.body.style.cursor = 'grab';
        }}
        onPointerOut={() => {
          if (!drag.current.dragging) document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, -1.2, 0]}>
          <cylinderGeometry args={[1.05, 1.15, 1.1, 24]} />
          <meshStandardMaterial color="#150f1d" metalness={0.92} roughness={0.2} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <cylinderGeometry args={[1.22, 1.06, 1.15, 24]} />
          <meshStandardMaterial color="#150f1d" metalness={0.92} roughness={0.2} envMapIntensity={1.5} />
        </mesh>

        <mesh position={[0, 0.25, 0]} material={purpleMat}>
          <cylinderGeometry args={[0.72, 0.72, 2.0, 20]} />
        </mesh>
        <mesh position={[0, 0.25, 0]} material={purpleHaloMat} scale={1.18}>
          <cylinderGeometry args={[0.72, 0.72, 2.0, 16]} />
        </mesh>

        {[0, 1, 2, 3].map((idx) => {
          const ang = (idx / 4) * Math.PI * 2 + Math.PI / 4;
          return (
            <mesh key={idx} position={[Math.cos(ang) * 0.98, 0.25, Math.sin(ang) * 0.98]}>
              <cylinderGeometry args={[0.075, 0.075, 2.25, 10]} />
              <meshStandardMaterial color="#d1d5db" metalness={1} roughness={0.08} envMapIntensity={1.9} />
            </mesh>
          );
        })}

        {[-0.65, 0.25, 1.2, 2.1].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.15, 0.085, 10, 32]} />
            <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.09} envMapIntensity={1.8} />
          </mesh>
        ))}

        <mesh position={[0, 0.25, 1.05]}>
          <boxGeometry args={[0.92, 0.36, 0.08]} />
          <meshBasicMaterial map={plateTex} />
        </mesh>
      </group>

      {bayPipes.map((p, idx) => {
        const up = new THREE.Vector3(0, 1, 0);
        const qSocket = new THREE.Quaternion().setFromUnitVectors(up, p.socketDir.clone().normalize());
        const qMid = new THREE.Quaternion().setFromUnitVectors(up, p.midDir.clone().normalize());
        const qEnd = new THREE.Quaternion().setFromUnitVectors(up, p.endDir.clone().normalize());
        return (
          <group key={idx}>
            <mesh geometry={p.liquidGeo} material={purpleLiquidMats[idx]} renderOrder={1} />
            <mesh geometry={p.glassGeo} renderOrder={2}>
              <meshStandardMaterial
                color="#d8b4fe"
                metalness={0.85}
                roughness={0.1}
                transparent
                opacity={0.18}
                depthWrite={false}
                envMapIntensity={1.8}
              />
            </mesh>
            <mesh geometry={p.haloGeo} material={purpleHaloMat} renderOrder={3} />
            <mesh position={p.socketPos} quaternion={qSocket}>
              <cylinderGeometry args={[0.21, 0.25, 0.24, 12]} />
              <meshStandardMaterial color="#1f1728" metalness={0.95} roughness={0.2} />
            </mesh>
            <mesh position={p.midPos} quaternion={qMid}>
              <cylinderGeometry args={[0.2, 0.2, 0.18, 12]} />
              <meshStandardMaterial color="#271f32" metalness={0.95} roughness={0.18} />
            </mesh>
            <mesh position={p.endPos} quaternion={qEnd}>
              <cylinderGeometry args={[0.22, 0.22, 0.2, 12]} />
              <meshStandardMaterial color="#271f32" metalness={0.95} roughness={0.18} />
            </mesh>
          </group>
        );
      })}

      {[-4.85, 4.85].map((x, idx) => (
        <group key={idx} position={[x, 0.1, 0.55]}>
          <mesh>
            <boxGeometry args={[1.05, 5.8, 1.35]} />
            <meshStandardMaterial color="#0c0812" metalness={0.78} roughness={0.38} />
          </mesh>
          <mesh position={[idx === 0 ? 0.54 : -0.54, 0, 0]}>
            <boxGeometry args={[0.04, 4.8, 0.14]} />
            <meshBasicMaterial color="#a855f7" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
});

/* -------------------------------------------------------------------------- */
/*  STAGE 04 (IMPACT & HIRE): Orbital Transmission Uplink & Relay Satellites  */
/* -------------------------------------------------------------------------- */
const TransmissionRelayBeacon = memo(function TransmissionRelayBeacon({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const rigRef = useRef<THREE.Group>(null);
  const dishAssemblyRef = useRef<THREE.Group>(null);
  const sat1OrbitRef = useRef<THREE.Group>(null);
  const sat2OrbitRef = useRef<THREE.Group>(null);
  const sat3OrbitRef = useRef<THREE.Group>(null);
  const pulseRingRefs = useRef<(THREE.Mesh | null)[]>([]);

  const [pulseOverdrive, setPulseOverdrive] = useState(false);
  const drag = useDragOrbit(-0.35, 0.22);

  const coreMat = usePlasmaMaterial(3.4, '#e0f2fe', '#0284c7');
  const coreHaloMat = useHaloMaterial('#38bdf8', 0.72);
  const beamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: 1.8 },
          uOffset: { value: 0.0 },
          uColorDeep: { value: new THREE.Color(0.04, 0.14, 0.32) },
          uColorMid: { value: new THREE.Color(0.22, 0.74, 0.97) },
          uColorCrest: { value: new THREE.Color(0.92, 0.98, 1.0) },
        },
        vertexShader: PLASMA_VERT,
        fragmentShader: ORBITAL_RUSH_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  // Smooth parabolic lathe geometry for the main uplink dish
  const dishGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const steps = 18;
    const maxR = 1.68;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const r = u * maxR;
      const y = 0.28 * u * u * 2.2 - 0.12;
      pts.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const pulseMaterials = useMemo(
    () =>
      [0, 1, 2].map(
        () =>
          new THREE.MeshBasicMaterial({
            color: '#38bdf8',
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
      ),
    []
  );

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const isVisible = scrollRef.current > 0.68;
    groupRef.current.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const spd = pulseOverdrive ? 2.5 : 1.0;

    coreMat.uniforms.uTime.value = t * spd;
    beamMat.uniforms.uTime.value = t;
    beamMat.uniforms.uSpeed.value = 1.6 * spd;

    if (!drag.current.dragging) {
      drag.current.rotY += drag.current.velY;
      drag.current.rotX = THREE.MathUtils.clamp(drag.current.rotX + drag.current.velX, -0.95, 0.95);
      drag.current.velY *= Math.pow(0.08, dt);
      drag.current.velX *= Math.pow(0.08, dt);
    }

    const df = dampFactor(9, dt);
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        drag.current.rotY + Math.sin(t * 0.28) * 0.18,
        df
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, drag.current.rotX, df);
    }

    if (dishAssemblyRef.current) {
      dishAssemblyRef.current.rotation.y += dt * 0.18 * spd;
    }

    // Orbiting relay satellites (Experience & Leadership nodes)
    if (sat1OrbitRef.current) sat1OrbitRef.current.rotation.y += dt * 0.52 * spd;
    if (sat2OrbitRef.current) sat2OrbitRef.current.rotation.y -= dt * 0.42 * spd;
    if (sat3OrbitRef.current) sat3OrbitRef.current.rotation.y += dt * 0.34 * spd;

    // Expanding transmission pulse waves ascending from dish feed
    pulseRingRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const phase = ((t * 0.65 * spd + i / 3) % 1 + 1) % 1;
      const scale = 0.42 + phase * 2.15;
      mesh.position.y = 0.85 + phase * 2.05;
      mesh.scale.set(scale, scale, 1);
      const mat = pulseMaterials[i];
      mat.opacity = Math.sin(phase * Math.PI) * (pulseOverdrive ? 0.92 : 0.68);
      mat.color.set(pulseOverdrive ? '#ff1e38' : i === 1 ? '#a855f7' : '#38bdf8');
    });
  });

  const strutAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group
      ref={groupRef}
      position={[0, -44.0, -43.5]}
      scale={0.94}
      onPointerDown={(e) => {
        e.stopPropagation();
        drag.current.dragging = true;
        drag.current.moved = false;
        drag.current.lastX = e.clientX;
        drag.current.lastY = e.clientY;
        document.body.style.cursor = 'grabbing';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!drag.current.moved) setPulseOverdrive((v) => !v);
      }}
      onPointerOver={() => {
        if (!drag.current.dragging) document.body.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        if (!drag.current.dragging) document.body.style.cursor = 'auto';
      }}
    >
      <group ref={rigRef}>
        {/* Tilted Uplink Dish + Transmission Spire Assembly */}
        <group ref={dishAssemblyRef} rotation={[0.16, 0, -0.08]} position={[0, -0.45, 0]}>
          {/* Chrome Base Gimbal Pedestal */}
          <mesh position={[0, -0.68, 0]}>
            <cylinderGeometry args={[0.72, 1.05, 0.32, 40]} />
            <meshStandardMaterial color="#d4d4d8" metalness={1} roughness={0.07} envMapIntensity={2.0} />
          </mesh>
          <mesh position={[0, -0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.88, 0.04, 14, 48]} />
            <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.26, 0.36, 0.45, 32]} />
            <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.06} envMapIntensity={2.1} />
          </mesh>

          {/* Parabolic Liquid-Chrome Collector Dish */}
          <mesh geometry={dishGeo}>
            <meshStandardMaterial
              color="#e5e7eb"
              metalness={1}
              roughness={0.055}
              envMapIntensity={2.2}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Outer Dish Rim Ring */}
          <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.69, 0.045, 16, 56]} />
            <meshStandardMaterial color="#e2e8f0" metalness={1} roughness={0.06} envMapIntensity={2.1} />
          </mesh>
          <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.54, 0.018, 12, 56]} />
            <meshStandardMaterial color="#38bdf8" emissive="#00b4ff" emissiveIntensity={1.6} />
          </mesh>

          {/* Dish Ribs & Feed Horn Tripod Struts */}
          {strutAngles.map((ang, idx) => (
            <group key={idx} rotation={[0, ang, 0]}>
              <mesh position={[0.68, 0.65, 0]} rotation={[0, 0, 0.56]}>
                <cylinderGeometry args={[0.028, 0.042, 1.38, 16]} />
                <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.07} envMapIntensity={2.0} />
              </mesh>
            </group>
          ))}

          {/* Focal Transceiver Housing + Glowing Uplink Orb */}
          <group position={[0, 1.15, 0]}>
            <mesh>
              <cylinderGeometry args={[0.18, 0.28, 0.3, 32]} />
              <meshStandardMaterial color="#d4d4d8" metalness={1} roughness={0.06} envMapIntensity={2.1} />
            </mesh>
            <mesh position={[0, 0.24, 0]} material={coreMat}>
              <sphereGeometry args={[0.24, 32, 32]} />
            </mesh>
            <mesh position={[0, 0.24, 0]} scale={1.55} material={coreHaloMat}>
              <sphereGeometry args={[0.24, 24, 24]} />
            </mesh>
          </group>

          {/* Vertical Transmission Beam Conduit */}
          <mesh position={[0, 1.95, 0]} material={beamMat}>
            <cylinderGeometry args={[0.045, 0.11, 2.25, 24, 1, true]} />
          </mesh>

          {/* 3 Ascending Expanding Signal Pulse Rings */}
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              ref={(el) => {
                pulseRingRefs.current[i] = el;
              }}
              position={[0, 1.1 + i * 0.6, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={pulseMaterials[i]}
            >
              <torusGeometry args={[0.62, 0.022, 12, 48]} />
            </mesh>
          ))}
        </group>

        {/* Orbital Relay Ring 1: InAmigos Remote Satellite (Sky Blue) */}
        <group rotation={[0.42, 0.2, 0.32]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.55, 0.016, 12, 64]} />
            <meshStandardMaterial color="#64748b" metalness={0.95} roughness={0.18} />
          </mesh>
          <group ref={sat1OrbitRef}>
            <group position={[2.55, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.11, 0.11, 0.34, 20]} />
                <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.06} envMapIntensity={2.0} />
              </mesh>
              <mesh position={[0, 0, 0.26]}>
                <boxGeometry args={[0.04, 0.14, 0.28]} />
                <meshStandardMaterial color="#38bdf8" emissive="#00b4ff" emissiveIntensity={1.6} />
              </mesh>
              <mesh position={[0, 0, -0.26]}>
                <boxGeometry args={[0.04, 0.14, 0.28]} />
                <meshStandardMaterial color="#38bdf8" emissive="#00b4ff" emissiveIntensity={1.6} />
              </mesh>
              <mesh position={[-1.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.01, 0.01, 2.35, 10]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.38} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Orbital Relay Ring 2: SGJSS Remote Satellite (Electric Purple) */}
        <group rotation={[-0.48, -0.28, -0.36]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.82, 0.016, 12, 64]} />
            <meshStandardMaterial color="#64748b" metalness={0.95} roughness={0.18} />
          </mesh>
          <group ref={sat2OrbitRef} rotation={[0, 2.1, 0]}>
            <group position={[2.82, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.11, 0.11, 0.34, 20]} />
                <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.06} envMapIntensity={2.0} />
              </mesh>
              <mesh position={[0, 0, 0.26]}>
                <boxGeometry args={[0.04, 0.14, 0.28]} />
                <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.6} />
              </mesh>
              <mesh position={[0, 0, -0.26]}>
                <boxGeometry args={[0.04, 0.14, 0.28]} />
                <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.6} />
              </mesh>
              <mesh position={[-1.38, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.01, 0.01, 2.6, 10]} />
                <meshBasicMaterial color="#a855f7" transparent opacity={0.38} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Orbital Relay Ring 3: IECSE & MIST Leadership Node (Laser Red) */}
        <group rotation={[0.14, 0.65, -0.58]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.3, 0.018, 12, 64]} />
            <meshStandardMaterial color="#71717a" metalness={0.95} roughness={0.16} />
          </mesh>
          <group ref={sat3OrbitRef} rotation={[0, 4.2, 0]}>
            <group position={[2.3, 0, 0]}>
              <mesh>
                <octahedronGeometry args={[0.16, 1]} />
                <meshStandardMaterial color="#e5e7eb" metalness={1} roughness={0.06} envMapIntensity={2.0} />
              </mesh>
              <mesh position={[0, 0, 0.24]}>
                <boxGeometry args={[0.035, 0.13, 0.25]} />
                <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={1.7} />
              </mesh>
              <mesh position={[0, 0, -0.24]}>
                <boxGeometry args={[0.035, 0.13, 0.25]} />
                <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={1.7} />
              </mesh>
              <mesh position={[-1.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.01, 0.01, 2.1, 10]} />
                <meshBasicMaterial color={RED} transparent opacity={0.38} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});

/* -------------------------------------------------------------------------- */
/*  Exact Keyframe-Locked Camera Rig (Zero Arc-Length Overshoot!)             */
/* -------------------------------------------------------------------------- */
const CAMERA_KEYFRAMES = [
  {
    pos: new THREE.Vector3(-0.15, 0.05, 7.6),
    look: new THREE.Vector3(0.95, 0.0, 0.0),
  },
  {
    pos: new THREE.Vector3(0.0, -14.3, -2.5),
    look: new THREE.Vector3(0.0, -14.3, -9.0),
  },
  {
    pos: new THREE.Vector3(0.0, -27.7, -14.2),
    look: new THREE.Vector3(0.0, -28.0, -22.0),
  },
  {
    pos: new THREE.Vector3(0.0, -44.0, -34.0),
    look: new THREE.Vector3(0.0, -44.0, -43.5),
  },
];

function CameraFlightRig({
  scrollRef,
  zoomRef,
  mouseRef,
}: {
  scrollRef: React.MutableRefObject<number>;
  zoomRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera, size } = useThree();
  const smoothed = useRef(0);
  const smoothedZoom = useRef(1);
  const smoothedMouse = useRef({ x: 0, y: 0 });
  const lookVec = useRef(new THREE.Vector3(0.9, -0.05, 0.25));

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const offsetDir = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const camDamp = dampFactor(7.5, dt);
    const lookDamp = dampFactor(8.5, dt);

    smoothed.current = THREE.MathUtils.lerp(smoothed.current, scrollRef.current, camDamp);
    smoothedZoom.current = THREE.MathUtils.lerp(smoothedZoom.current, zoomRef.current, camDamp);
    smoothedMouse.current.x = THREE.MathUtils.lerp(smoothedMouse.current.x, mouseRef.current.x, camDamp);
    smoothedMouse.current.y = THREE.MathUtils.lerp(smoothedMouse.current.y, mouseRef.current.y, camDamp);

    // Map t in [0..1] directly onto exact keyframes at 0, 1/3, 2/3, 1 with smoothstep
    const scaled = THREE.MathUtils.clamp(smoothed.current, 0, 1) * 3;
    const idx = Math.min(Math.floor(scaled), 2);
    const rawFrac = scaled - idx;
    const ease = rawFrac * rawFrac * (3 - 2 * rawFrac);

    const a = CAMERA_KEYFRAMES[idx];
    const b = CAMERA_KEYFRAMES[idx + 1];

    targetPos.lerpVectors(a.pos, b.pos, ease);
    targetLook.lerpVectors(a.look, b.look, ease);

    // Portrait mobile camera adaptation: frame full 3D models cleanly on narrow screens
    const aspect = size.width / Math.max(size.height, 1);
    const portraitPull =
      aspect < 1 ? THREE.MathUtils.clamp(1.12 / Math.pow(aspect, 0.48), 1.0, 1.85) : 1.0;

    if (aspect < 0.85) {
      const heroBlend =
        1 - THREE.MathUtils.smoothstep(smoothed.current, 0.0, 0.28);
      const mobileFactor =
        heroBlend * THREE.MathUtils.clamp((0.85 - aspect) * 1.6, 0, 1);
      targetPos.x += mobileFactor * 2.05;
      targetLook.x += mobileFactor * 0.98;
      // Look slightly down so y=0 Orbital Core sits cleanly in upper portrait window above Hero card
      targetLook.y -= mobileFactor * 0.92;
      targetPos.y -= mobileFactor * 0.65;
    }

    offsetDir
      .subVectors(targetPos, targetLook)
      .multiplyScalar(smoothedZoom.current * portraitPull);
    targetPos.copy(targetLook).add(offsetDir);

    targetPos.x += smoothedMouse.current.x * 0.22;
    targetPos.y += smoothedMouse.current.y * 0.14;

    camera.position.lerp(targetPos, lookDamp);
    lookVec.current.lerp(targetLook, lookDamp);
    camera.lookAt(lookVec.current);
  });

  return null;
}

export const LiquidChromeLabCanvas = memo(function LiquidChromeLabCanvas({
  scrollRef,
  activeStage,
  activeProjectIndex,
  zoomLevel,
  conduitSpeed,
  globeSpinCommand,
  gameActive,
  onConduitPulse,
  onSelectPodFact,
  onSelectPipeProject,
  onScoreHit,
}: {
  scrollRef: React.MutableRefObject<number>;
  activeStage: number;
  activeProjectIndex: number;
  zoomLevel: number;
  conduitSpeed: number;
  globeSpinCommand: { yaw: number; pitch: number };
  gameActive: boolean;
  onConduitPulse: () => void;
  onSelectPodFact: (fact: string) => void;
  onSelectPipeProject: (project: ProjectItem) => void;
  onScoreHit: (points: number) => void;
}) {
  const zoomRef = useRef(1);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    zoomRef.current = zoomLevel;
  }, [zoomLevel]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  return (
    <div className="fixed inset-0 z-0" style={{ touchAction: 'pan-y' }}>
      <Canvas
        dpr={[1, 1.25]}
        style={{ touchAction: 'pan-y' }}
        camera={{ position: [-0.2, 0.1, 7.2], fov: 44, near: 0.1, far: 85 }}
        gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
      >
        <color attach="background" args={['#030305']} />
        <fog attach="fog" args={['#030305', 16, 44]} />

        <Environment resolution={64} frames={1}>
          <group rotation={[-Math.PI / 4, 0, 0.3]}>
            <Lightformer form="rect" intensity={5.0} color="#ffffff" position={[0, 6, -3]} scale={[14, 2.2, 1]} />
            <Lightformer form="rect" intensity={3.8} color="#ffffff" position={[-6, 3, 4]} scale={[10, 1.5, 1]} />
            <Lightformer form="rect" intensity={3.8} color="#ff1e38" position={[6, -3, 3]} scale={[10, 2, 1]} />
            <Lightformer form="rect" intensity={2.4} color="#fecdd3" position={[0, -6, 2]} scale={[12, 1.6, 1]} />
          </group>
        </Environment>

        <ambientLight intensity={0.22} />
        <directionalLight position={[5, 8, 6]} intensity={1.9} color="#ffffff" />
        <pointLight position={[3, 1, 5]} intensity={2.5} color={RED} />
        <pointLight position={[1, -14, -5]} intensity={2.8} color={RED} />
        <pointLight position={[0, -26, -18]} intensity={3.4} color="#a855f7" />

        <CameraFlightRig scrollRef={scrollRef} zoomRef={zoomRef} mouseRef={mouseRef} />
        <CosmicStardustField />

        <OrbitalSculpture
          mouseRef={mouseRef}
          scrollRef={scrollRef}
          onSelectPodFact={onSelectPodFact}
        />
        <NeuralConduitJunction
          pulseSpeed={conduitSpeed}
          globeSpinCommand={globeSpinCommand}
          activeProjectIndex={activeProjectIndex}
          onPulseClick={onConduitPulse}
          onSelectPipeProject={onSelectPipeProject}
          scrollRef={scrollRef}
        />
        <ReactorChamber scrollRef={scrollRef} />
        <TransmissionRelayBeacon scrollRef={scrollRef} />

        <ReactorGameTargets
          active={gameActive}
          activeStage={activeStage}
          onScoreHit={onScoreHit}
        />
      </Canvas>
    </div>
  );
});
