import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { isOkeyWildcard, OKEY_COLOR_META, type OkeyColor, type OkeyTile } from '../world/engines/okey';
import type { OpenedMeld } from '../world/engines/okey101';

export interface Okey3DPlayerInfo {
  name: string;
  handCount: number;
  lastDiscard: OkeyTile | null;
}

export interface Okey3DTableProps {
  variant: 'classic' | '101';
  playerHand: OkeyTile[];
  opponents: [Okey3DPlayerInfo, Okey3DPlayerInfo, Okey3DPlayerInfo]; // [right, top, left]
  indicator: OkeyTile;
  okeyDef: { color: OkeyColor; num: number };
  poolCount: number;
  leftDiscard: OkeyTile | null;
  playerLastDiscard: OkeyTile | null;
  selectedUids: string[];
  currentIndex: number;
  canDrawPool: boolean;
  canDrawDiscard: boolean;
  melds?: OpenedMeld[];
  onTileClick: (uid: string) => void;
  onDrawPool: () => void;
  onDrawDiscard?: () => void;
  onMeldClick?: (meldId: string) => void;
}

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

function createWoodTexture(base: string, dark: string, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 64; i++) {
    ctx.strokeStyle = i % 2 === 0 ? dark : 'rgba(255,220,175,0.08)';
    ctx.lineWidth = 2 + (i % 4);
    ctx.beginPath();
    const y = (i / 64) * 512;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i * 0.7) * 14, 340, y - Math.cos(i * 0.5) * 14, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createFeltTexture(variant: 'classic' | '101', maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 360);
  if (variant === 'classic') {
    grad.addColorStop(0, '#166b43');
    grad.addColorStop(1, '#0b4429');
  } else {
    grad.addColorStop(0, '#125a7a');
    grad.addColorStop(1, '#09344a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle baize weave grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197) % 512;
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle table seam circle
  ctx.strokeStyle = 'rgba(230,201,124,0.18)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 118, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createTileFaceTexture(
  tile: OkeyTile,
  isWild: boolean,
  maxAniso: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 288;
  const ctx = c.getContext('2d')!;

  // Ivory molded plastic tile body face
  const g = ctx.createLinearGradient(0, 0, 192, 288);
  g.addColorStop(0, '#fffef8');
  g.addColorStop(1, '#efe4cb');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 192, 288);

  // Inner bevel rim
  ctx.strokeStyle = isWild ? '#16a34a' : '#d6c5a3';
  ctx.lineWidth = isWild ? 12 : 6;
  ctx.strokeRect(8, 8, 176, 272);

  // Subtle recessed number circle
  ctx.fillStyle = 'rgba(0,0,0,0.035)';
  ctx.beginPath();
  ctx.arc(96, 118, 62, 0, Math.PI * 2);
  ctx.fill();

  const colorHex = tile.isFakeJoker ? '#334155' : OKEY_COLOR_META[tile.color].hex;

  if (tile.isFakeJoker) {
    ctx.fillStyle = '#0f766e';
    ctx.font = '900 44px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 96, 100);
    ctx.fillStyle = '#1e293b';
    ctx.font = '800 34px system-ui, -apple-system, sans-serif';
    ctx.fillText('SAHTE', 96, 162);
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText('OKEY', 96, 200);
  } else {
    ctx.fillStyle = colorHex;
    ctx.font = '900 122px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(tile.num), 96, 116);

    // Classic embossed pip dot / diamond below the number
    ctx.beginPath();
    ctx.arc(96, 214, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(90, 208, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isWild) {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(154, 38, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 154, 40);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildWoodenIstaka(
  width: number,
  woodMat: THREE.Material,
  darkWoodMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const depth = 0.85;

  // Back sloped spine board (real Turkish walnut café rack profile)
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, 0.98, 0.14), woodMat);
  back.position.set(0, 0.56, -0.26);
  back.rotation.x = -0.32;
  back.castShadow = true;
  back.receiveShadow = true;
  g.add(back);

  // Lower shelf ledge (front tier)
  const lowerLedge = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 0.52), woodMat);
  lowerLedge.position.set(0, 0.18, 0.12);
  lowerLedge.castShadow = true;
  lowerLedge.receiveShadow = true;
  g.add(lowerLedge);

  // Front lip preventing tiles from sliding forward
  const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(width, 0.11, 0.08), darkWoodMat);
  lowerLip.position.set(0, 0.25, 0.36);
  g.add(lowerLip);

  // Upper shelf ledge (back tier for 2-row Okey & 101 rack!)
  const upperLedge = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.38), woodMat);
  upperLedge.position.set(0, 0.54, -0.06);
  upperLedge.castShadow = true;
  upperLedge.receiveShadow = true;
  g.add(upperLedge);

  const upperLip = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, 0.07), darkWoodMat);
  upperLip.position.set(0, 0.6, 0.11);
  g.add(upperLip);

  // Carved walnut side cheeks
  const cheekGeo = new THREE.BoxGeometry(0.14, 0.82, depth);
  const leftCheek = new THREE.Mesh(cheekGeo, darkWoodMat);
  leftCheek.position.set(-width / 2 - 0.07, 0.42, 0);
  leftCheek.castShadow = true;
  g.add(leftCheek);

  const rightCheek = new THREE.Mesh(cheekGeo, darkWoodMat);
  rightCheek.position.set(width / 2 + 0.07, 0.42, 0);
  rightCheek.castShadow = true;
  g.add(rightCheek);

  // Brass corner rivets
  const rivetMat = new THREE.MeshStandardMaterial({
    color: '#d8b45c',
    metalness: 0.85,
    roughness: 0.28,
  });
  const rivetGeo = new THREE.SphereGeometry(0.032, 8, 8);
  for (const sx of [-1, 1]) {
    const r = new THREE.Mesh(rivetGeo, rivetMat);
    r.position.set(sx * (width / 2 + 0.07), 0.72, 0.34);
    g.add(r);
  }

  return g;
}

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

export function Okey3DTable(props: Okey3DTableProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const propsRef = useRef(props);
  propsRef.current = props;

  const syncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);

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
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 1 : 8);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#13221c');
    scene.fog = new THREE.Fog('#13221c', 18, 38);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 80);
    camera.position.set(0, 7.6, 10.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.45, 0.85);
    controls.minDistance = 6.2;
    controls.maxDistance = 17;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.update();

    // Warm overhead Turkish tea-house lighting
    const hemi = new THREE.HemisphereLight('#fff6e5', '#1b3828', 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff2d6', 1.85);
    key.position.set(5, 14, 7);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#8ac4a6', 0.6);
    rim.position.set(-7, 6, -8);
    scene.add(rim);

    // Table materials
    const walnutTex = createWoodTexture('#6b3f22', '#3c2110', maxAniso);
    const rackWoodTex = createWoodTexture('#945d34', '#5c361a', maxAniso);
    const feltTex = createFeltTexture(propsRef.current.variant, maxAniso);

    const frameWoodMat = new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.46,
      metalness: 0.06,
    });
    const rackWoodMat = new THREE.MeshStandardMaterial({
      map: rackWoodTex,
      roughness: 0.42,
      metalness: 0.05,
    });
    const darkRackMat = new THREE.MeshStandardMaterial({
      color: '#4f2c15',
      roughness: 0.52,
      metalness: 0.06,
    });
    const feltMat = new THREE.MeshStandardMaterial({
      map: feltTex,
      roughness: 0.92,
      metalness: 0.0,
    });
    const tileBodyMat = new THREE.MeshStandardMaterial({
      color: '#f7f0de',
      roughness: 0.28,
      metalness: 0.04,
    });
    const tileSelectedMat = new THREE.MeshStandardMaterial({
      color: '#bbf7d0',
      emissive: '#16a34a',
      emissiveIntensity: 0.35,
      roughness: 0.24,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d4af52',
      metalness: 0.85,
      roughness: 0.26,
    });

    // Square café Okey table
    const tableSize = 11.4;
    const feltMesh = new THREE.Mesh(new THREE.BoxGeometry(tableSize, 0.36, tableSize), feltMat);
    feltMesh.position.y = -0.18;
    feltMesh.receiveShadow = true;
    scene.add(feltMesh);

    const railThick = 0.58;
    const railH = 0.52;
    const railPos = tableSize / 2 + railThick / 2;
    const horizRailGeo = new THREE.BoxGeometry(tableSize + railThick * 2, railH, railThick);
    const vertRailGeo = new THREE.BoxGeometry(railThick, railH, tableSize);

    for (const sz of [-1, 1]) {
      const r = new THREE.Mesh(horizRailGeo, frameWoodMat);
      r.position.set(0, 0.02, sz * railPos);
      r.receiveShadow = true;
      r.castShadow = true;
      scene.add(r);
    }
    for (const sx of [-1, 1]) {
      const r = new THREE.Mesh(vertRailGeo, frameWoodMat);
      r.position.set(sx * railPos, 0.02, 0);
      r.receiveShadow = true;
      r.castShadow = true;
      scene.add(r);
    }
    // Brass corner brackets
    const cornerGeo = new THREE.BoxGeometry(0.66, railH + 0.04, 0.66);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cb = new THREE.Mesh(cornerGeo, brassMat);
        cb.position.set(sx * railPos, 0.02, sz * railPos);
        scene.add(cb);
      }
    }

    // Shared 3D ivory tile geometry (authentic Turkish Okey tile ratio ~ 1 : 1.48 : 0.35)
    const tileW = 0.52;
    const tileH = 0.76;
    const tileD = 0.16;
    const tileGeo = new THREE.BoxGeometry(tileW, tileH, tileD);

    // 4 real wooden 2-tier İstaka racks around the table
    const playerRackWidth = propsRef.current.variant === '101' ? 8.8 : 7.8;
    const playerRack = buildWoodenIstaka(playerRackWidth, rackWoodMat, darkRackMat);
    playerRack.position.set(0, 0, 4.35);
    scene.add(playerRack);

    const oppRackTop = buildWoodenIstaka(7.2, rackWoodMat, darkRackMat);
    oppRackTop.position.set(0, 0, -4.45);
    oppRackTop.rotation.y = Math.PI;
    scene.add(oppRackTop);

    const oppRackRight = buildWoodenIstaka(6.4, rackWoodMat, darkRackMat);
    oppRackRight.position.set(4.55, 0, 0);
    oppRackRight.rotation.y = -Math.PI / 2;
    scene.add(oppRackRight);

    const oppRackLeft = buildWoodenIstaka(6.4, rackWoodMat, darkRackMat);
    oppRackLeft.position.set(-4.55, 0, 0);
    oppRackLeft.rotation.y = Math.PI / 2;
    scene.add(oppRackLeft);

    // Dynamic groups rebuilt only when game state updates
    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const faceTexCache = new Map<string, THREE.CanvasTexture>();
    const faceMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const getTileFaceMat = (tile: OkeyTile, okeyDef: { color: OkeyColor; num: number }) => {
      const wild = isOkeyWildcard(tile, okeyDef);
      const key = tile.isFakeJoker ? 'FJ' : `${tile.color}_${tile.num}_${wild ? 1 : 0}`;
      let m = faceMatCache.get(key);
      if (!m) {
        const tex = createTileFaceTexture(tile, wild, maxAniso);
        faceTexCache.set(key, tex);
        m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.03 });
        faceMatCache.set(key, m);
      }
      return m;
    };

    const makeTileMesh = (tile: OkeyTile | null, okeyDef: { color: OkeyColor; num: number }, selected = false) => {
      const body = selected ? tileSelectedMat : tileBodyMat;
      if (!tile) {
        return new THREE.Mesh(tileGeo, body);
      }
      const front = getTileFaceMat(tile, okeyDef);
      // BoxGeometry material order: +x, -x, +y, -y, +z (front), -z (back)
      const mats = [body, body, body, body, front, body];
      return new THREE.Mesh(tileGeo, mats);
    };

    let clickableMeshes: THREE.Object3D[] = [];

    const syncDynamicScene = () => {
      const p = propsRef.current;
      // Clear previous dynamic children (shared geometries/cached materials remain alive)
      while (dynamicGroup.children.length > 0) {
        dynamicGroup.remove(dynamicGroup.children[0]);
      }
      clickableMeshes = [];

      // 1) Center draw stack + Gösterge tile on top
      const stackLayers = Math.max(1, Math.min(7, Math.ceil(p.poolCount / 14)));
      const stackGroup = new THREE.Group();
      stackGroup.position.set(-0.55, 0.08, -0.15);
      for (let i = 0; i < stackLayers; i++) {
        const t = new THREE.Mesh(tileGeo, tileBodyMat);
        t.rotation.x = -Math.PI / 2;
        t.position.set((i % 2) * 0.015, i * (tileD + 0.005), 0);
        t.castShadow = true;
        t.userData = { action: 'drawPool' };
        stackGroup.add(t);
        clickableMeshes.push(t);
      }
      // Second decorative stack beside draw pile (classic Okey twin stack)
      for (let i = 0; i < Math.max(1, stackLayers - 1); i++) {
        const t = new THREE.Mesh(tileGeo, tileBodyMat);
        t.rotation.x = -Math.PI / 2;
        t.position.set(0.68, i * (tileD + 0.005), 0);
        t.castShadow = true;
        t.userData = { action: 'drawPool' };
        stackGroup.add(t);
        clickableMeshes.push(t);
      }
      if (p.canDrawPool) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 1.08, 32),
          new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(0.32, 0.015, 0);
        ring.userData = { action: 'drawPool' };
        stackGroup.add(ring);
        clickableMeshes.push(ring);
      }
      dynamicGroup.add(stackGroup);

      // Gösterge tile displayed face-up right next to center stack
      const indBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.14, 0.96),
        darkRackMat
      );
      indBase.position.set(1.18, 0.07, -0.15);
      dynamicGroup.add(indBase);
      const indMesh = makeTileMesh(p.indicator, p.okeyDef, false);
      indMesh.rotation.x = -Math.PI / 2;
      indMesh.position.set(1.18, 0.22, -0.15);
      indMesh.castShadow = true;
      dynamicGroup.add(indMesh);

      // 2) Player's foreground 2-tier 3D wooden İstaka tiles
      const hand = p.playerHand;
      const perRow = Math.max(11, Math.ceil(hand.length / 2));
      const rackUsableW = playerRackWidth - 0.55;
      const stepX = Math.min(0.6, rackUsableW / Math.max(1, perRow - 1));

      hand.forEach((tile, idx) => {
        const isUpper = idx >= perRow;
        const col = isUpper ? idx - perRow : idx;
        const rowCount = isUpper ? hand.length - perRow : Math.min(perRow, hand.length);
        const x = (col - (rowCount - 1) / 2) * stepX;
        const selected = p.selectedUids.includes(tile.uid);

        const mesh = makeTileMesh(tile, p.okeyDef, selected);
        mesh.scale.setScalar(p.variant === '101' ? 0.92 : 1.0);
        const baseY = isUpper ? 0.95 : 0.6;
        const baseZ = isUpper ? 4.18 : 4.46;
        mesh.position.set(x, baseY + (selected ? 0.24 : 0), baseZ + (selected ? 0.08 : 0));
        mesh.rotation.x = -0.32;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { action: 'tile', uid: tile.uid };
        dynamicGroup.add(mesh);
        clickableMeshes.push(mesh);
      });

      // 3) 3 Opponent İstaka racks (showing tile backs facing player)
      const renderOpponentRackTiles = (
        count: number,
        rackPos: [number, number, number],
        rotY: number
      ) => {
        const group = new THREE.Group();
        group.position.set(rackPos[0], rackPos[1], rackPos[2]);
        group.rotation.y = rotY;
        const shown = Math.min(18, count);
        const perR = Math.max(9, Math.ceil(shown / 2));
        const dx = Math.min(0.54, 5.4 / Math.max(1, perR - 1));
        for (let i = 0; i < shown; i++) {
          const upper = i >= perR;
          const col = upper ? i - perR : i;
          const rc = upper ? shown - perR : Math.min(perR, shown);
          const m = new THREE.Mesh(tileGeo, tileBodyMat);
          m.scale.setScalar(0.84);
          m.position.set((col - (rc - 1) / 2) * dx, upper ? 0.92 : 0.58, upper ? -0.14 : 0.12);
          m.rotation.x = -0.32;
          m.castShadow = true;
          group.add(m);
        }
        dynamicGroup.add(group);
      };
      renderOpponentRackTiles(p.opponents[0].handCount, [4.55, 0, 0], -Math.PI / 2);
      renderOpponentRackTiles(p.opponents[1].handCount, [0, 0, -4.45], Math.PI);
      renderOpponentRackTiles(p.opponents[2].handCount, [-4.55, 0, 0], Math.PI / 2);

      // 4) Corner discard piles (left discard is clickable to take)
      const placeDiscard = (
        tile: OkeyTile | null,
        x: number,
        z: number,
        clickable = false
      ) => {
        if (!tile) return;
        const m = makeTileMesh(tile, p.okeyDef, false);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, 0.1, z);
        m.castShadow = true;
        if (clickable) {
          m.userData = { action: 'drawDiscard' };
          clickableMeshes.push(m);
        }
        dynamicGroup.add(m);
        if (clickable && p.canDrawDiscard) {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.46, 0.54, 24),
            new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(x, 0.02, z);
          ring.userData = { action: 'drawDiscard' };
          dynamicGroup.add(ring);
          clickableMeshes.push(ring);
        }
      };
      placeDiscard(p.leftDiscard, -2.95, 2.35, Boolean(p.onDrawDiscard));
      placeDiscard(p.playerLastDiscard, 2.95, 2.35, false);
      placeDiscard(p.opponents[0].lastDiscard, 2.95, -2.35, false);
      placeDiscard(p.opponents[1].lastDiscard, -2.95, -2.35, false);

      // 5) 101 Okey opened melds displayed right on the green baize felt!
      if (p.variant === '101' && p.melds && p.melds.length > 0) {
        p.melds.slice(0, 8).forEach((meld, mIdx) => {
          const row = Math.floor(mIdx / 2);
          const colSide = mIdx % 2 === 0 ? -1.95 : 1.95;
          const z = 1.45 - row * 0.92;
          const count = meld.tiles.length;
          const step = Math.min(0.42, 2.55 / Math.max(1, count));
          meld.tiles.forEach((t, ti) => {
            const m = makeTileMesh(t, p.okeyDef, false);
            m.scale.setScalar(0.72);
            m.rotation.x = -Math.PI / 2;
            m.position.set(colSide + (ti - (count - 1) / 2) * step, 0.1, z);
            m.userData = { action: 'meld', meldId: meld.id };
            dynamicGroup.add(m);
            clickableMeshes.push(m);
          });
        });
      }
    };

    syncRef.current = syncDynamicScene;
    syncDynamicScene();

    // Pointer click raycasting (ignore drags)
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length === 0) return;
      const ud = hits[0].object.userData as { action?: string; uid?: string; meldId?: string };
      if (ud.action === 'tile' && ud.uid) propsRef.current.onTileClick(ud.uid);
      else if (ud.action === 'drawPool') propsRef.current.onDrawPool();
      else if (ud.action === 'drawDiscard' && propsRef.current.onDrawDiscard) propsRef.current.onDrawDiscard();
      else if (ud.action === 'meld' && ud.meldId && propsRef.current.onMeldClick) propsRef.current.onMeldClick(ud.meldId);
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nw = Math.max(entry.contentRect.width, 260);
      const nh = Math.max(entry.contentRect.height, 220);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let rafId = 0;
    let alive = true;
    const renderLoop = () => {
      if (!alive) return;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        window.setTimeout(() => {
          if (alive) rafId = requestAnimationFrame(renderLoop);
        }, 45);
      } else {
        rafId = requestAnimationFrame(renderLoop);
      }
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      faceTexCache.forEach((t) => t.dispose());
      faceMatCache.forEach((m) => m.dispose());
      walnutTex.dispose();
      rackWoodTex.dispose();
      feltTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      tileGeo.dispose();
      horizRailGeo.dispose();
      vertRailGeo.dispose();
      cornerGeo.dispose();
      frameWoodMat.dispose();
      rackWoodMat.dispose();
      darkRackMat.dispose();
      feltMat.dispose();
      tileBodyMat.dispose();
      tileSelectedMat.dispose();
      brassMat.dispose();
      renderer.dispose();
      syncRef.current = null;
    };
  }, [props.variant]);

  useEffect(() => {
    syncRef.current?.();
  }, [
    props.playerHand,
    props.opponents,
    props.indicator,
    props.okeyDef,
    props.poolCount,
    props.leftDiscard,
    props.playerLastDiscard,
    props.selectedUids,
    props.currentIndex,
    props.canDrawPool,
    props.canDrawDiscard,
    props.melds,
  ]);

  if (webglError) {
    return (
      <div className="w-full h-[320px] rounded-2xl bg-[#0e3022] text-emerald-100 flex items-center justify-center p-4 text-center text-sm">
        3D görünüm bu cihazda açılamadı. Üstteki düğmeden 2D moda geçebilirsiniz.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] rounded-2xl overflow-hidden border-2 border-[#6b4423] shadow-[0_14px_38px_rgba(0,0,0,0.45)] bg-[#13221c]">
      <div ref={mountRef} className="w-full h-full touch-none" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-lg bg-[#0d241c]/92 border border-[#c9a24b]/40 px-2.5 py-1 text-[11px] font-semibold text-[#f3e4bc]">
        3D Ahşap Istaka · Taşa dokun seç, ortadaki desteye dokun çek
      </div>
    </div>
  );
}
