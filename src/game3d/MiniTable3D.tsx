import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ChessMove, ChessPiece, ChessPieceType } from '../world/engines/chess';
import type { BackgammonState, BgMove } from '../world/engines/backgammon';
import type { XoxState } from '../world/engines/xox';
import { build3DDie, getDieTopRotation } from './models';

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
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

function makeWoodTex(base: string, dark: string, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = i % 2 === 0 ? dark : 'rgba(255,220,180,0.08)';
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    const y = (i / 40) * 256;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(90, y + Math.sin(i) * 8, 170, y - Math.cos(i) * 8, 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildStauntonPiece(type: ChessPieceType, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const baseGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.14, 18);
  const base = new THREE.Mesh(baseGeo, mat);
  base.position.y = 0.07;
  base.castShadow = true;
  g.add(base);

  if (type === 'p') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 0.48, 16), mat);
    body.position.y = 0.34;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat);
    head.position.y = 0.66;
    head.castShadow = true;
    g.add(head);
  } else if (type === 'r') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.62, 16), mat);
    body.position.y = 0.42;
    body.castShadow = true;
    g.add(body);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.2, 16), mat);
    crown.position.y = 0.78;
    crown.castShadow = true;
    g.add(crown);
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.12), mat);
      b.position.set(Math.cos(ang) * 0.18, 0.92, Math.sin(ang) * 0.18);
      g.add(b);
    }
  } else if (type === 'n') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.45, 16), mat);
    stem.position.y = 0.32;
    stem.castShadow = true;
    g.add(stem);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.3), mat);
    neck.position.set(0, 0.68, -0.02);
    neck.rotation.x = 0.28;
    neck.castShadow = true;
    g.add(neck);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.32), mat);
    snout.position.set(0, 0.84, 0.14);
    snout.rotation.x = 0.35;
    snout.castShadow = true;
    g.add(snout);
  } else if (type === 'b') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.72, 16), mat);
    body.position.y = 0.46;
    body.castShadow = true;
    g.add(body);
    const mitre = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mat);
    mitre.scale.set(1, 1.35, 1);
    mitre.position.y = 0.92;
    mitre.castShadow = true;
    g.add(mitre);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), mat);
    tip.position.y = 1.18;
    g.add(tip);
  } else if (type === 'q') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 0.88, 18), mat);
    body.position.y = 0.54;
    body.castShadow = true;
    g.add(body);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 8, 18), mat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.98;
    g.add(collar);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat);
    orb.position.y = 1.12;
    orb.castShadow = true;
    g.add(orb);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), mat);
    finial.position.y = 1.31;
    g.add(finial);
  } else {
    // King
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.98, 18), mat);
    body.position.y = 0.58;
    body.castShadow = true;
    g.add(body);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.2, 18), mat);
    crown.position.y = 1.12;
    crown.castShadow = true;
    g.add(crown);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.08), mat);
    crossV.position.y = 1.33;
    g.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.08), mat);
    crossH.position.y = 1.35;
    g.add(crossH);
  }

  return g;
}

export function Chess3DTable({
  board,
  selected,
  legalMoves,
  onSquareClick,
}: {
  board: Array<Array<ChessPiece | null>>;
  selected: { r: number; c: number } | null;
  legalMoves: ChessMove[];
  onSquareClick: (r: number, c: number) => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ board, selected, legalMoves, onSquareClick });
  stateRef.current = { board, selected, legalMoves, onSquareClick };
  const syncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoftwareGl = detectSoftwareGl();
    const w = Math.max(container.clientWidth, 280);
    const h = Math.max(container.clientHeight, 260);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 1 : 8);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#191f28');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.2, 60);
    camera.position.set(0, 8.2, 8.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.2, 0.2);
    controls.minDistance = 6;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.update();

    scene.add(new THREE.HemisphereLight('#fff4e0', '#2a303c', 0.95));
    const key = new THREE.DirectionalLight('#fff0d2', 1.75);
    key.position.set(5, 12, 7);
    key.castShadow = !isSoftwareGl;
    scene.add(key);

    const frameTex = makeWoodTex('#4e301c', '#2b190d', maxAniso);
    const frameMat = new THREE.MeshStandardMaterial({ map: frameTex, roughness: 0.44 });
    const lightSqMat = new THREE.MeshStandardMaterial({ color: '#f0dab5', roughness: 0.38 });
    const darkSqMat = new THREE.MeshStandardMaterial({ color: '#8f6241', roughness: 0.42 });
    const selSqMat = new THREE.MeshStandardMaterial({ color: '#34d399', emissive: '#059669', emissiveIntensity: 0.35, roughness: 0.35 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: '#faf4e6', roughness: 0.24, metalness: 0.05 });
    const ebonyMat = new THREE.MeshStandardMaterial({ color: '#1e242b', roughness: 0.26, metalness: 0.12 });
    const targetMat = new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.85, side: THREE.DoubleSide });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.42, 9.0), frameMat);
    plinth.position.y = -0.21;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const sqGeo = new THREE.BoxGeometry(1, 0.08, 1);
    const sqMeshes: THREE.Mesh[][] = [];
    const clickables: THREE.Object3D[] = [];
    for (let r = 0; r < 8; r++) {
      const row: THREE.Mesh[] = [];
      for (let c = 0; c < 8; c++) {
        const m = new THREE.Mesh(sqGeo, (r + c) % 2 === 1 ? darkSqMat : lightSqMat);
        m.position.set(c - 3.5, 0.04, r - 3.5);
        m.receiveShadow = true;
        m.userData = { r, c };
        scene.add(m);
        clickables.push(m);
        row.push(m);
      }
      sqMeshes.push(row);
    }

    const piecesGroup = new THREE.Group();
    scene.add(piecesGroup);

    const sync = () => {
      const { board: b, selected: sel, legalMoves: legals } = stateRef.current;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const isSel = sel?.r === r && sel?.c === c;
          sqMeshes[r][c].material = isSel ? selSqMat : (r + c) % 2 === 1 ? darkSqMat : lightSqMat;
        }
      }
      while (piecesGroup.children.length > 0) {
        piecesGroup.remove(piecesGroup.children[0]);
      }

      for (const mv of legals) {
        const occupied = Boolean(b[mv.toR][mv.toC]);
        const ring = new THREE.Mesh(
          occupied ? new THREE.RingGeometry(0.32, 0.44, 24) : new THREE.CircleGeometry(0.18, 20),
          targetMat
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(mv.toC - 3.5, 0.1, mv.toR - 3.5);
        ring.userData = { r: mv.toR, c: mv.toC };
        piecesGroup.add(ring);
      }

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const pc = b[r][c];
          if (!pc) continue;
          const grp = buildStauntonPiece(pc.type, pc.color === 'w' ? ivoryMat : ebonyMat);
          grp.position.set(c - 3.5, 0.08, r - 3.5);
          if (pc.color === 'w') grp.rotation.y = Math.PI;
          piecesGroup.add(grp);
        }
      }
    };
    syncRef.current = sync;
    sync();

    let downX = 0;
    let downY = 0;
    const onDown = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(clickables, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { r: number; c: number };
        stateRef.current.onSquareClick(ud.r, ud.c);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const onContextLost = (e: Event) => { e.preventDefault(); setWebglError(true); };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver((entries) => {
      const ent = entries[0];
      if (!ent) return;
      const nw = Math.max(ent.contentRect.width, 260);
      const nh = Math.max(ent.contentRect.height, 240);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let alive = true;
    let rafId = 0;
    const loop = () => {
      if (!alive) return;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) window.setTimeout(() => { if (alive) rafId = requestAnimationFrame(loop); }, 45);
      else rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      frameTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      sqGeo.dispose();
      frameMat.dispose();
      lightSqMat.dispose();
      darkSqMat.dispose();
      selSqMat.dispose();
      ivoryMat.dispose();
      ebonyMat.dispose();
      targetMat.dispose();
      renderer.dispose();
      syncRef.current = null;
    };
  }, []);

  useEffect(() => {
    syncRef.current?.();
  }, [board, selected, legalMoves]);

  if (webglError) {
    return (
      <div className="w-full h-[320px] rounded-2xl bg-slate-900 text-slate-200 flex items-center justify-center p-4 text-sm text-center">
        3D Satranç bu cihazda açılamadı. Üstten 2D moda geçebilirsiniz.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[500px] rounded-2xl overflow-hidden border-2 border-[#6b4423] bg-[#191f28] shadow-xl">
      <div ref={mountRef} className="w-full h-full touch-none" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-lg bg-[#111827]/92 border border-amber-400/35 px-2.5 py-1 text-[11px] font-semibold text-amber-100">
        3D Staunton Satranç · Sürükle: Çevir · Taşa dokun: Oyna
      </div>
    </div>
  );
}

function createBackgammonFieldTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d4b07e';
  ctx.fillRect(0, 0, 1024, 768);

  const halfW = 468;
  const drawHalf = (startX: number) => {
    const colW = halfW / 6;
    for (let i = 0; i < 6; i++) {
      const x = startX + i * colW;
      // Top triangles
      ctx.fillStyle = i % 2 === 0 ? '#7c341d' : '#f2dfc0';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + colW, 0);
      ctx.lineTo(x + colW / 2, 305);
      ctx.closePath();
      ctx.fill();
      // Bottom triangles
      ctx.fillStyle = i % 2 === 1 ? '#7c341d' : '#f2dfc0';
      ctx.beginPath();
      ctx.moveTo(x, 768);
      ctx.lineTo(x + colW, 768);
      ctx.lineTo(x + colW / 2, 463);
      ctx.closePath();
      ctx.fill();
    }
  };
  drawHalf(22);
  drawHalf(534);
  // Central walnut bar hinge strip
  ctx.fillStyle = '#4a2b16';
  ctx.fillRect(490, 0, 44, 768);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function Backgammon3DTable({
  state,
  selectedFrom,
  legalMoves,
  onPointClick,
}: {
  state: BackgammonState;
  selectedFrom: number | 'bar' | null;
  legalMoves: BgMove[];
  onPointClick: (idx: number | 'bar' | 'off') => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ state, selectedFrom, legalMoves, onPointClick });
  stateRef.current = { state, selectedFrom, legalMoves, onPointClick };
  const syncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoftwareGl = detectSoftwareGl();
    const w = Math.max(container.clientWidth, 280);
    const h = Math.max(container.clientHeight, 260);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 1 : 8);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1c1914');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.2, 60);
    camera.position.set(0, 9.2, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.1, 0.1);
    controls.minDistance = 6;
    controls.maxDistance = 17;
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.update();

    scene.add(new THREE.HemisphereLight('#fff2da', '#2d231a', 0.95));
    const key = new THREE.DirectionalLight('#ffefd0', 1.75);
    key.position.set(4, 12, 6);
    key.castShadow = !isSoftwareGl;
    scene.add(key);

    const fieldTex = createBackgammonFieldTexture(maxAniso);
    const walnutTex = makeWoodTex('#5c361d', '#331c0e', maxAniso);
    const walnutMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.45 });
    const fieldMat = new THREE.MeshStandardMaterial({ map: fieldTex, roughness: 0.55 });
    const whiteChipMat = new THREE.MeshStandardMaterial({ color: '#faf3e3', roughness: 0.25 });
    const blackChipMat = new THREE.MeshStandardMaterial({ color: '#1b2026', roughness: 0.26, metalness: 0.1 });
    const destMat = new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.85 });
    const selMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.9 });

    // Open wooden Tavla case
    const boardW = 10.6;
    const boardD = 7.8;
    const base = new THREE.Mesh(new THREE.BoxGeometry(boardW, 0.35, boardD), fieldMat);
    base.position.y = -0.175;
    base.receiveShadow = true;
    scene.add(base);

    const railH = 0.58;
    const railT = 0.42;
    for (const sz of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(boardW + railT * 2, railH, railT), walnutMat);
      r.position.set(0, 0.08, sz * (boardD / 2 + railT / 2));
      scene.add(r);
    }
    for (const sx of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(railT, railH, boardD), walnutMat);
      r.position.set(sx * (boardW / 2 + railT / 2), 0.08, 0);
      scene.add(r);
    }
    const barMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, boardD), walnutMat);
    barMesh.position.set(0, 0.06, 0);
    barMesh.userData = { idx: 'bar' as const };
    scene.add(barMesh);

    const chipGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24);
    const die1 = build3DDie(0.44);
    const die2 = build3DDie(0.44);
    die1.position.set(-1.3, 0.22, 0);
    die2.position.set(1.3, 0.22, 0);
    scene.add(die1);
    scene.add(die2);

    const dynamic = new THREE.Group();
    scene.add(dynamic);

    let clickables: THREE.Object3D[] = [barMesh];

    const pointToWorld = (idx: number): { x: number; zDir: number } => {
      const isTop = idx >= 12;
      const col = isTop ? idx - 12 : 11 - idx; // 0..11 left to right
      const halfOffset = col < 6 ? -5.0 + 0.54 + col * 0.78 : 0.62 + (col - 6) * 0.78;
      return { x: halfOffset, zDir: isTop ? -1 : 1 };
    };

    const sync = () => {
      const { state: s, selectedFrom: sel, legalMoves: legals } = stateRef.current;
      while (dynamic.children.length > 0) dynamic.remove(dynamic.children[0]);
      clickables = [barMesh];

      const movesFromSel = sel === null ? [] : legals.filter((m) => m.from === sel);

      for (let idx = 0; idx < 24; idx++) {
        const { x, zDir } = pointToWorld(idx);
        const val = s.points[idx];
        const count = Math.abs(val);
        const isWhite = val > 0;
        const isDest = movesFromSel.some((m) => m.to === idx);
        const isSel = sel === idx;

        // Invisible easy-tap hitbox for each triangle point
        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(0.76, 0.08, 3.2),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.set(x, 0.06, zDir * 2.1);
        hit.userData = { idx };
        dynamic.add(hit);
        clickables.push(hit);

        if (isDest || isSel) {
          const glow = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.38, 20), isSel ? selMat : destMat);
          glow.rotation.x = -Math.PI / 2;
          glow.position.set(x, 0.025, zDir * 3.35);
          dynamic.add(glow);
        }

        const shown = Math.min(count, 6);
        for (let i = 0; i < shown; i++) {
          const chip = new THREE.Mesh(chipGeo, isWhite ? whiteChipMat : blackChipMat);
          const stackExtra = i >= 5 ? 0.16 : 0;
          chip.position.set(x, 0.08 + stackExtra, zDir * (3.32 - (i % 5) * 0.62));
          chip.castShadow = true;
          chip.userData = { idx };
          dynamic.add(chip);
          clickables.push(chip);
        }
      }

      // Captured bar checkers
      for (let i = 0; i < s.bar.white; i++) {
        const c = new THREE.Mesh(chipGeo, whiteChipMat);
        c.position.set(0, 0.38 + i * 0.15, 0.9);
        c.userData = { idx: 'bar' as const };
        dynamic.add(c);
        clickables.push(c);
      }
      for (let i = 0; i < s.bar.black; i++) {
        const c = new THREE.Mesh(chipGeo, blackChipMat);
        c.position.set(0, 0.38 + i * 0.15, -0.9);
        c.userData = { idx: 'bar' as const };
        dynamic.add(c);
        clickables.push(c);
      }

      // 3D dice face orientations
      die1.visible = s.dice[0] > 0;
      die2.visible = s.dice[1] > 0;
      if (s.dice[0] > 0) {
        const q1 = getDieTopRotation(s.dice[0]);
        die1.rotation.copy(q1);
      }
      if (s.dice[1] > 0) {
        const q2 = getDieTopRotation(s.dice[1]);
        die2.rotation.copy(q2);
      }
    };
    syncRef.current = sync;
    sync();

    let downX = 0;
    let downY = 0;
    const onDown = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(clickables, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { idx: number | 'bar' };
        if (ud.idx !== undefined) stateRef.current.onPointClick(ud.idx);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const onContextLost = (e: Event) => { e.preventDefault(); setWebglError(true); };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver((entries) => {
      const ent = entries[0];
      if (!ent) return;
      const nw = Math.max(ent.contentRect.width, 260);
      const nh = Math.max(ent.contentRect.height, 240);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let alive = true;
    let rafId = 0;
    const loop = () => {
      if (!alive) return;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) window.setTimeout(() => { if (alive) rafId = requestAnimationFrame(loop); }, 45);
      else rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      fieldTex.dispose();
      walnutTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      chipGeo.dispose();
      walnutMat.dispose();
      fieldMat.dispose();
      whiteChipMat.dispose();
      blackChipMat.dispose();
      destMat.dispose();
      selMat.dispose();
      renderer.dispose();
      syncRef.current = null;
    };
  }, []);

  useEffect(() => {
    syncRef.current?.();
  }, [state, selectedFrom, legalMoves]);

  if (webglError) {
    return (
      <div className="w-full h-[300px] rounded-2xl bg-[#3d2514] text-amber-100 flex items-center justify-center p-4 text-sm text-center">
        3D Tavla bu cihazda açılamadı. Üstten 2D moda geçebilirsiniz.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[350px] sm:h-[430px] rounded-2xl overflow-hidden border-2 border-[#6b4423] bg-[#1c1914] shadow-xl">
      <div ref={mountRef} className="w-full h-full touch-none" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-lg bg-[#1c140e]/92 border border-amber-400/35 px-2.5 py-1 text-[11px] font-semibold text-amber-100">
        3D Ahşap Tavla · Pula ve yeşil hedef haneye dokunun
      </div>
    </div>
  );
}

export function Xox3DTable({
  state,
  onCellClick,
}: {
  state: XoxState;
  onCellClick: (i: number) => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ state, onCellClick });
  stateRef.current = { state, onCellClick };
  const syncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoftwareGl = detectSoftwareGl();
    const w = Math.max(container.clientWidth, 260);
    const h = Math.max(container.clientHeight, 260);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 1 : 8);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#14202b');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.2, 40);
    camera.position.set(0, 6.4, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0, 0);
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.update();

    scene.add(new THREE.HemisphereLight('#ffffff', '#1e293b', 0.95));
    const key = new THREE.DirectionalLight('#fff2d6', 1.7);
    key.position.set(4, 10, 5);
    scene.add(key);

    const woodTex = makeWoodTex('#633b20', '#382010', maxAniso);
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d4af52', metalness: 0.85, roughness: 0.25 });
    const cellMat = new THREE.MeshStandardMaterial({ color: '#243547', roughness: 0.45 });
    const winCellMat = new THREE.MeshStandardMaterial({ color: '#059669', emissive: '#047857', emissiveIntensity: 0.4, roughness: 0.35 });
    const xMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.45, roughness: 0.22 });
    const oMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.5, roughness: 0.22 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.36, 5.6), woodMat);
    base.position.y = -0.18;
    scene.add(base);

    for (const pos of [-0.88, 0.88]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.16, 0.12), brassMat);
      hBar.position.set(0, 0.08, pos);
      scene.add(hBar);
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 5.1), brassMat);
      vBar.position.set(pos, 0.08, 0);
      scene.add(vBar);
    }

    const cells: THREE.Mesh[] = [];
    const cellGeo = new THREE.BoxGeometry(1.58, 0.08, 1.58);
    for (let i = 0; i < 9; i++) {
      const r = Math.floor(i / 3);
      const c = i % 3;
      const m = new THREE.Mesh(cellGeo, cellMat);
      m.position.set((c - 1) * 1.76, 0.04, (r - 1) * 1.76);
      m.userData = { idx: i };
      scene.add(m);
      cells.push(m);
    }

    const marks = new THREE.Group();
    scene.add(marks);

    const sync = () => {
      const { state: s } = stateRef.current;
      while (marks.children.length > 0) marks.remove(marks.children[0]);
      s.board.forEach((v, i) => {
        const r = Math.floor(i / 3);
        const c = i % 3;
        const x = (c - 1) * 1.76;
        const z = (r - 1) * 1.76;
        cells[i].material = s.winLine?.includes(i) ? winCellMat : cellMat;
        if (v === 'X') {
          const grp = new THREE.Group();
          const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 0.26), xMat);
          b1.rotation.y = Math.PI / 4;
          const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 0.26), xMat);
          b2.rotation.y = -Math.PI / 4;
          grp.add(b1, b2);
          grp.position.set(x, 0.2, z);
          marks.add(grp);
        } else if (v === 'O') {
          const t = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.13, 14, 28), oMat);
          t.rotation.x = Math.PI / 2;
          t.position.set(x, 0.2, z);
          marks.add(t);
        }
      });
    };
    syncRef.current = sync;
    sync();

    let downX = 0;
    let downY = 0;
    const onDown = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(cells, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData as { idx: number };
        stateRef.current.onCellClick(ud.idx);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const ro = new ResizeObserver((entries) => {
      const ent = entries[0];
      if (!ent) return;
      const nw = Math.max(ent.contentRect.width, 240);
      const nh = Math.max(ent.contentRect.height, 240);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let alive = true;
    let rafId = 0;
    const loop = () => {
      if (!alive) return;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) window.setTimeout(() => { if (alive) rafId = requestAnimationFrame(loop); }, 45);
      else rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      woodTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      cellGeo.dispose();
      woodMat.dispose();
      brassMat.dispose();
      cellMat.dispose();
      winCellMat.dispose();
      xMat.dispose();
      oMat.dispose();
      renderer.dispose();
      syncRef.current = null;
    };
  }, []);

  useEffect(() => {
    syncRef.current?.();
  }, [state]);

  if (webglError) {
    return (
      <div className="w-full h-[280px] rounded-2xl bg-slate-900 text-slate-200 flex items-center justify-center p-4 text-sm text-center">
        3D XOX bu cihazda açılamadı. Üstten 2D moda geçebilirsiniz.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] rounded-2xl overflow-hidden border-2 border-[#6b4423] bg-[#14202b] shadow-xl">
      <div ref={mountRef} className="w-full h-full touch-none" />
    </div>
  );
}
