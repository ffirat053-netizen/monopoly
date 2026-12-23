import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { computeBowlingScore, getBowlingTurnInfo } from '../engines/bowling';
import { gameSfx } from '../engines/sound';

const PIN_POSITIONS: Array<[number, number]> = [
  [0, -14.2],
  [-0.36, -14.78], [0.36, -14.78],
  [-0.72, -15.36], [0, -15.36], [0.72, -15.36],
  [-1.08, -15.94], [-0.36, -15.94], [0.36, -15.94], [1.08, -15.94],
];

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createLaneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#D9A76E';
  ctx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 82, 34, 0.14)' : 'rgba(255, 224, 178, 0.16)';
    ctx.fillRect(i * 16, 0, 16, 1024);
  }
  // Lane targeting arrows
  ctx.fillStyle = '#3B2314';
  for (let k = 0; k < 7; k++) {
    const x = 68 + k * 62;
    const y = 620 - Math.abs(k - 3) * 32;
    ctx.beginPath();
    ctx.moveTo(x, y - 22);
    ctx.lineTo(x - 10, y + 12);
    ctx.lineTo(x + 10, y + 12);
    ctx.closePath();
    ctx.fill();
  }
  // Foul line
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(0, 955, 512, 10);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPinGroup(pinMat: THREE.Material, stripeMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.075, 0.0),
    new THREE.Vector2(0.115, 0.14),
    new THREE.Vector2(0.112, 0.28),
    new THREE.Vector2(0.048, 0.44),
    new THREE.Vector2(0.044, 0.56),
    new THREE.Vector2(0.068, 0.66),
    new THREE.Vector2(0.045, 0.72),
    new THREE.Vector2(0.0, 0.74),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), pinMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const stripe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.05, 0.045, 16), stripeMat);
  stripe1.position.y = 0.47;
  g.add(stripe1);
  const stripe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.049, 0.035, 16), stripeMat);
  stripe2.position.y = 0.535;
  g.add(stripe2);
  return g;
}

export function Bowling3DGameModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw' | 'completed', score: number, opponent: string, pts: number) => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [rolls, setRolls] = useState<number[]>([]);
  const [aimX, setAimX] = useState(0); // -0.9..0.9
  const [spin, setSpin] = useState(0); // -1..1
  const [power, setPower] = useState(0.78); // 0.3..1.0
  const [rolling, setRolling] = useState(false);
  const [lastBanner, setLastBanner] = useState('Yön, falso ve gücü ayarlayıp topu atın!');
  const [reported, setReported] = useState(false);

  const scoreInfo = useMemo(() => computeBowlingScore(rolls), [rolls]);
  const turnInfo = useMemo(() => getBowlingTurnInfo(rolls), [rolls]);

  // Ref bridge so the Three.js loop never tears down on UI updates
  const simRef = useRef({
    rolling: false,
    ballPos: new THREE.Vector3(0, 0.24, 1.2),
    ballVel: new THREE.Vector3(0, 0, 0),
    ballSpin: 0,
    pinsStanding: Array(10).fill(true) as boolean[],
    pinsPos: PIN_POSITIONS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    pinsVel: PIN_POSITIONS.map(() => new THREE.Vector3(0, 0, 0)),
    pinsRot: PIN_POSITIONS.map(() => new THREE.Vector3(0, 0, 0)),
    hitSet: new Set<number>(),
    doneTimer: 0,
    onRollComplete: (_knocked: number) => {},
    aimX: 0,
  });

  simRef.current.aimX = aimX;

  useEffect(() => {
    simRef.current.onRollComplete = (knocked: number) => {
      setRolling(false);
      setRolls((prev) => {
        const next = [...prev, knocked];
        const info = getBowlingTurnInfo(next);
        if (knocked === 10 || (info.shouldResetRack && turnInfo.pinsStandingBeforeRoll === knocked && knocked > 0)) {
          setLastBanner(knocked === 10 ? 'STRIKE! Tüm lobutlar devrildi!' : 'SPARE! Harika temizlik!');
        } else {
          setLastBanner(`${knocked} lobut devrildi.`);
        }
        return next;
      });
    };
  }, [turnInfo.pinsStandingBeforeRoll]);

  useEffect(() => {
    if (scoreInfo.isComplete && !reported) {
      setReported(true);
      gameSfx.win();
      onMatchFinish('completed', scoreInfo.totalScore, '3D Bowling Salonu', Math.max(25, Math.round(scoreInfo.totalScore * 0.4)));
    }
  }, [scoreInfo.isComplete, scoreInfo.totalScore, reported, onMatchFinish]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 360);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#132238');
    scene.fog = new THREE.Fog('#132238', 18, 42);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, (container.clientWidth || 640) / (container.clientHeight || 360), 0.1, 60);
    camera.position.set(0, 2.55, 5.2);
    camera.lookAt(0, 0.25, -10.5);

    // Warm/cool studio rig
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x3b2a1d, 0.9));
    const key = new THREE.DirectionalLight(0xfff4d6, 1.5);
    key.position.set(3.5, 8, 4);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const backRim = new THREE.PointLight(0x38bdf8, 1.4, 24);
    backRim.position.set(0, 2.8, -16.5);
    scene.add(backRim);

    // Lane deck
    const laneTex = createLaneTexture();
    laneTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const laneMat = new THREE.MeshStandardMaterial({ map: laneTex, roughness: 0.24, metalness: 0.05 });
    const lane = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 20), laneMat);
    lane.position.set(0, -0.06, -7.2);
    lane.receiveShadow = true;
    scene.add(lane);

    // Gutters & rails
    const gutterMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.65, metalness: 0.25 });
    for (const side of [-1, 1]) {
      const gutter = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 20), gutterMat);
      gutter.position.set(side * 1.51, -0.14, -7.2);
      scene.add(gutter);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 20), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.5 }));
      rail.position.set(side * 1.82, 0.06, -7.2);
      scene.add(rail);
    }

    // Back wall & colorful family-hall fascia
    const wall = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 0.4), new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.7 }));
    wall.position.set(0, 2.1, -17.4);
    scene.add(wall);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 0.4), new THREE.MeshStandardMaterial({ color: '#0E9F6E', roughness: 0.35, emissive: '#065F46', emissiveIntensity: 0.35 }));
    fascia.position.set(0, 2.7, -15.4);
    scene.add(fascia);

    // Aim guide marker
    const aimGuide = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 6.2), new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.55 }));
    aimGuide.rotation.x = -Math.PI / 2;
    aimGuide.position.set(0, 0.015, -2.5);
    scene.add(aimGuide);

    // Ball composite group (sphere + finger hole accents)
    const ballGroup = new THREE.Group();
    const ballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshPhysicalMaterial({ color: '#2563EB', roughness: 0.16, metalness: 0.2, clearcoat: 1.0, clearcoatRoughness: 0.08 })
    );
    ballMesh.castShadow = true;
    ballGroup.add(ballMesh);
    const holeMat = new THREE.MeshBasicMaterial({ color: '#0F172A' });
    for (const [hx, hy, hz] of [[-0.04, 0.21, 0.08], [0.04, 0.21, 0.08], [0, 0.19, 0.14]]) {
      const hole = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), holeMat);
      hole.position.set(hx, hy, hz);
      ballGroup.add(hole);
    }
    ballGroup.position.copy(simRef.current.ballPos);
    scene.add(ballGroup);

    // 10 composite LatheGeometry pins
    const pinMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.28, metalness: 0.05 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.35 });
    const pinGroups = PIN_POSITIONS.map(([x, z]) => {
      const g = createPinGroup(pinMat, stripeMat);
      g.position.set(x, 0, z);
      scene.add(g);
      return g;
    });

    let frameId = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const sim = simRef.current;

      if (!sim.rolling) {
        sim.ballPos.x = THREE.MathUtils.damp(sim.ballPos.x, sim.aimX, 10, dt);
        aimGuide.visible = true;
        aimGuide.position.x = sim.ballPos.x;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 5.2, 5, dt);
        camera.lookAt(sim.ballPos.x * 0.25, 0.25, -10.5);
      } else {
        aimGuide.visible = false;
        // Apply spin curve while on lane
        if (Math.abs(sim.ballPos.x) < 1.28) {
          sim.ballVel.x += sim.ballSpin * dt * 2.2;
        }
        sim.ballPos.addScaledVector(sim.ballVel, dt);
        ballGroup.rotation.x += sim.ballVel.z * dt * 3.8;
        ballGroup.rotation.z -= sim.ballVel.x * dt * 2.6;

        // Gutter drop
        if (Math.abs(sim.ballPos.x) > 1.32) {
          sim.ballPos.y = Math.max(0.08, sim.ballPos.y - dt * 1.4);
          sim.ballVel.x *= 0.6;
        }

        // Pin collisions
        if (sim.ballPos.y > 0.14) {
          for (let i = 0; i < 10; i++) {
            if (!sim.pinsStanding[i] || sim.hitSet.has(i)) continue;
            const d = Math.hypot(sim.ballPos.x - sim.pinsPos[i].x, sim.ballPos.z - sim.pinsPos[i].z);
            if (d < 0.36) {
              sim.hitSet.add(i);
              sim.pinsVel[i].set((sim.pinsPos[i].x - sim.ballPos.x) * 9.5 + sim.ballVel.x * 0.45, 1.5, sim.ballVel.z * 0.72);
              sim.pinsRot[i].set(4.5, (Math.random() - 0.5) * 6, (sim.pinsPos[i].x - sim.ballPos.x) * 8);
              gameSfx.pinHit(sim.hitSet.size);
              // Chain reaction scatter to neighboring pins
              for (let j = 0; j < 10; j++) {
                if (i === j || !sim.pinsStanding[j] || sim.hitSet.has(j)) continue;
                const pd = Math.hypot(sim.pinsPos[i].x - sim.pinsPos[j].x, sim.pinsPos[i].z - sim.pinsPos[j].z);
                if (pd < 0.92 && Math.random() < 0.78) {
                  sim.hitSet.add(j);
                  sim.pinsVel[j].set((sim.pinsPos[j].x - sim.pinsPos[i].x) * 7, 1.2, sim.ballVel.z * 0.5);
                  sim.pinsRot[j].set(4.0, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 7);
                }
              }
            }
          }
        }

        camera.position.z = THREE.MathUtils.damp(camera.position.z, Math.max(-4.5, sim.ballPos.z + 6.5), 4, dt);
        camera.lookAt(0, 0.25, -14.2);

        if (sim.ballPos.z < -17.5) {
          sim.doneTimer += dt;
          if (sim.doneTimer > 0.75) {
            const knocked = sim.hitSet.size;
            for (const i of sim.hitSet) sim.pinsStanding[i] = false;
            sim.rolling = false;
            sim.doneTimer = 0;
            sim.onRollComplete(knocked);
          }
        }
      }

      ballGroup.position.copy(sim.ballPos);
      for (let i = 0; i < 10; i++) {
        const g = pinGroups[i];
        if (!sim.pinsStanding[i] && !sim.hitSet.has(i)) {
          g.visible = false;
          continue;
        }
        g.visible = true;
        if (sim.hitSet.has(i)) {
          sim.pinsPos[i].addScaledVector(sim.pinsVel[i], dt);
          sim.pinsVel[i].y -= 6.5 * dt;
          if (sim.pinsPos[i].y < 0.08) sim.pinsPos[i].y = 0.08;
          g.rotation.x += sim.pinsRot[i].x * dt;
          g.rotation.y += sim.pinsRot[i].y * dt;
          g.rotation.z += sim.pinsRot[i].z * dt;
        } else {
          g.rotation.set(0, 0, 0);
        }
        g.position.copy(sim.pinsPos[i]);
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    tick();

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.dispose();
      laneTex.dispose();
    };
  }, []);

  // Reset rack automatically when turnInfo says so
  useEffect(() => {
    const sim = simRef.current;
    if (!sim.rolling) {
      sim.ballPos.set(aimX, 0.24, 1.2);
      sim.ballVel.set(0, 0, 0);
      sim.hitSet.clear();
      if (turnInfo.shouldResetRack || rolls.length === 0) {
        sim.pinsStanding = Array(10).fill(true);
      }
      sim.pinsPos = PIN_POSITIONS.map(([x, z]) => new THREE.Vector3(x, 0, z));
      sim.pinsVel = PIN_POSITIONS.map(() => new THREE.Vector3(0, 0, 0));
      sim.pinsRot = PIN_POSITIONS.map(() => new THREE.Vector3(0, 0, 0));
    }
  }, [rolls, turnInfo.shouldResetRack, aimX]);

  const throwBall = () => {
    if (rolling || scoreInfo.isComplete) return;
    const sim = simRef.current;
    sim.ballPos.set(aimX, 0.24, 1.2);
    sim.ballVel.set(0, 0, -(9.5 + power * 8.5));
    sim.ballSpin = spin;
    sim.hitSet.clear();
    sim.doneTimer = 0;
    sim.rolling = true;
    setRolling(true);
    setLastBanner('Top ilerliyor...');
    gameSfx.click();
  };

  const resetMatch = () => {
    setRolls([]);
    setReported(false);
    setRolling(false);
    setLastBanner('Yeni oyun! Yön, falso ve gücü ayarlayın.');
    gameSfx.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            Toplam: {scoreInfo.totalScore} puan · Strike: {scoreInfo.strikes} · Spare: {scoreInfo.spares}
          </span>
          <button onClick={resetMatch} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white">
            <RotateCcw className="h-4 w-4" /> Yeni Maç
          </button>
        </div>
      </div>

      {/* 3D WebGL Viewport with solid HUD controls below (no backdrop-blur over WebGL) */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-[#132238] shadow-md">
        <div className="flex items-center justify-between bg-[#0F1B2D] px-4 py-2 text-xs text-sky-100">
          <span className="font-semibold">{lastBanner}</span>
          <span className="tabular-nums">Frame {Math.min(10, turnInfo.frameIndex + 1)} / 10</span>
        </div>
        <div ref={mountRef} className="h-[340px] sm:h-[400px] w-full" />
        <div className="grid gap-4 bg-[#0F1B2D] p-4 sm:grid-cols-4 items-center">
          <label className="text-xs text-slate-200 space-y-1">
            <span>Konum / Yön ({aimX.toFixed(2)})</span>
            <input type="range" min={-0.9} max={0.9} step={0.05} value={aimX} onChange={(e) => setAimX(Number(e.target.value))} disabled={rolling} className="w-full accent-sky-400" />
          </label>
          <label className="text-xs text-slate-200 space-y-1">
            <span>Falso ({spin.toFixed(2)})</span>
            <input type="range" min={-0.9} max={0.9} step={0.05} value={spin} onChange={(e) => setSpin(Number(e.target.value))} disabled={rolling} className="w-full accent-emerald-400" />
          </label>
          <label className="text-xs text-slate-200 space-y-1">
            <span>Güç (%{Math.round(power * 100)})</span>
            <input type="range" min={0.35} max={1} step={0.05} value={power} onChange={(e) => setPower(Number(e.target.value))} disabled={rolling} className="w-full accent-amber-400" />
          </label>
          <button
            onClick={throwBall}
            disabled={rolling || scoreInfo.isComplete}
            className="min-h-[48px] rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45"
          >
            {scoreInfo.isComplete ? 'Maç Bitti' : rolling ? 'Atılıyor...' : 'Topu At'}
          </button>
        </div>
      </div>

      {/* Real 10-Frame Scoreboard */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="grid min-w-[680px] grid-cols-10 gap-1.5 text-center tabular-nums">
          {Array.from({ length: 10 }).map((_, f) => (
            <div key={f} className={`rounded-xl border p-1.5 ${f === turnInfo.frameIndex && !scoreInfo.isComplete ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="text-[10px] font-semibold text-slate-500">{f + 1}</div>
              <div className="mt-1 flex justify-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-100 min-h-[18px]">
                {(turnInfo.frameDisplay[f] || []).map((sym, i) => <span key={i}>{sym || '·'}</span>)}
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{scoreInfo.cumulative[f] ?? '-'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
