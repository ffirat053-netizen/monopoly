// Authentic Real-Life 3D Karadeniz Monopoly Tabletop powered by Three.js PBR.
// Features:
// - Exact 11x11 classic Monopoly board layout with crisp procedural CanvasTextures for all 40 squares
// - Raised walnut hardwood frame with brass corner brackets on emerald parlor felt
// - Real 3D multi-part Houses (1..4 green cottages) & 3D grand red Hotels (5) on owned property bands
// - All 6 sculpted 3D Karadeniz player character figurines with smooth square-by-square hopping
// - Physical 3D stacked Şans & Kamu Fonu card decks, 3D KODES jail bars, and 3D tumbling dice
// - Interactive raycasting (hover highlight + click square to open PropertyDeedModal)
// - Smooth OrbitControls + collapsible bottom camera dock (3D, Üstten, Takip)

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, Eye, LocateFixed } from 'lucide-react';
import { BOARD_SQUARES, COLOR_GROUP_META, formatMoney } from '../game/boardData';
import type { LogEntry, Player, PropertyState, TurnPhase } from '../game/types';
import {
  BOARD_HALF,
  BOARD_SPAN,
  BOARD_TOP_Y,
  CENTER_SPAN,
  getBuildingSlotWorld,
  getPawnSlotWorld,
  getSquareTransform,
} from '../game3d/boardLayout';
import {
  createCardDeckTexture,
  createCenterBoardTexture,
  createCornerSquareTexture,
  createFeltTableTexture,
  createPropertySquareTexture,
  createWalnutWoodTexture,
} from '../game3d/textures';
import {
  build3DDie,
  build3DHotel,
  build3DHouse,
  build3DPlayerPawn,
  buildMiniPineTree,
  getDieTopRotation,
} from '../game3d/models';
import { DAY_PHASE_INFO, type DayPhase } from '../game/realLife';

export interface Board3DViewProps {
  properties: Record<string, PropertyState>;
  players: Player[];
  currentPlayer: Player;
  dice: [number, number];
  diceRolling: boolean;
  phase: TurnPhase;
  freeParkingPot: number;
  houseRulesFreeParking: boolean;
  lastLog?: LogEntry;
  dayPhase?: DayPhase;
  onSelectSquare: (squareId: number) => void;
}

type CameraPreset = 'isometric' | 'top' | 'follow';

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _dieTargetQuat1 = new THREE.Quaternion();
const _dieTargetQuat2 = new THREE.Quaternion();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();
const _targetColor = new THREE.Color();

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

interface PawnAnimState {
  playerId: number;
  token: Player['token'];
  color: string;
  mesh: THREE.Group;
  logicalSquare: number;
  visualSquare: number;
  hopQueue: number[];
  hopProgress: number;
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  inJail: boolean;
  facingRotY: number;
}

interface BuildingSlotCache {
  key: string;
  group: THREE.Group;
  popScale: number;
}

export function Board3DView({
  properties,
  players,
  currentPlayer,
  dice,
  diceRolling,
  freeParkingPot,
  houseRulesFreeParking,
  lastLog,
  dayPhase = 'gunduz',
  onSelectSquare,
}: Board3DViewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [hoveredSquareName, setHoveredSquareName] = useState<string | null>(null);

  // Live refs so React state updates never recreate the WebGL context
  const onSelectSquareRef = useRef(onSelectSquare);
  onSelectSquareRef.current = onSelectSquare;

  const propsRef = useRef(properties);
  propsRef.current = properties;

  const playersRef = useRef(players);
  playersRef.current = players;

  const currentPlayerRef = useRef(currentPlayer);
  currentPlayerRef.current = currentPlayer;

  const diceRef = useRef(dice);
  diceRef.current = dice;

  const diceRollingRef = useRef(diceRolling);
  diceRollingRef.current = diceRolling;

  const cameraPresetRef = useRef<CameraPreset>(cameraPreset);
  cameraPresetRef.current = cameraPreset;

  const dayPhaseRef = useRef<DayPhase>(dayPhase);
  dayPhaseRef.current = dayPhase;

  const transitionActiveRef = useRef(false);
  const lastPresetRef = useRef<CameraPreset>('isometric');

  // Sync triggers updated by effects
  const syncSceneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (lastPresetRef.current !== cameraPreset) {
      lastPresetRef.current = cameraPreset;
      transitionActiveRef.current = true;
    }
  }, [cameraPreset]);

  useEffect(() => {
    syncSceneRef.current?.();
  }, [properties, players, currentPlayer.id, dice, diceRolling]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(240, container.clientWidth);
    const height = Math.max(240, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const initialMood = DAY_PHASE_INFO[dayPhaseRef.current];
    scene.background = new THREE.Color(initialMood.bgHex);
    scene.fog = new THREE.FogExp2(initialMood.bgHex, initialMood.fogDensity);

    // Studio PBR environment reflections (mandatory on every device)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(0, 13.8, 13.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0.2);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 5.5;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI / 2 - 0.14;
    controls.update();

    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
    });

    // Warm/cool 3-point parlor lighting rig (dynamically synced to real-world time of day)
    const hemi = new THREE.HemisphereLight(initialMood.hemiSky, initialMood.hemiGround, initialMood.hemiIntensity);
    hemi.position.set(0, 20, 0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(initialMood.keyColor, initialMood.keyIntensity);
    keyLight.position.set(initialMood.keyPos[0], initialMood.keyPos[1], initialMood.keyPos[2]);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 42;
      const d = 8.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialMood.rimColor, initialMood.rimIntensity);
    rimLight.position.set(-10, 10, -10);
    scene.add(rimLight);

    // Track disposable textures & geometries
    const disposableTextures: THREE.Texture[] = [envTex];
    const trackTex = (t: THREE.CanvasTexture) => {
      disposableTextures.push(t);
      return t;
    };

    // --- Outer Parlor Felt Tabletop ---
    const feltTex = trackTex(createFeltTableTexture(maxAniso));
    const tablePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.94, metalness: 0.02 })
    );
    tablePlane.rotation.x = -Math.PI / 2;
    tablePlane.position.y = -0.58;
    tablePlane.receiveShadow = true;
    scene.add(tablePlane);

    // Soft contact shadow directly under the board cabinet
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x06120c,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const underShadow = new THREE.Mesh(new THREE.PlaneGeometry(BOARD_SPAN + 1.5, BOARD_SPAN + 1.5), shadowMat);
    underShadow.rotation.x = -Math.PI / 2;
    underShadow.position.y = -0.56;
    scene.add(underShadow);

    // --- Raised Bevelled Walnut Hardwood Cabinet Frame ---
    const woodTex = trackTex(createWalnutWoodTexture(maxAniso));
    const woodMat = new THREE.MeshPhysicalMaterial({
      map: woodTex,
      roughness: 0.42,
      metalness: 0.06,
      clearcoat: 0.35,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdab458,
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.5,
    });

    const boardBox = new THREE.Mesh(new THREE.BoxGeometry(BOARD_SPAN + 0.56, 0.54, BOARD_SPAN + 0.56), woodMat);
    boardBox.position.y = -0.29;
    boardBox.castShadow = true;
    boardBox.receiveShadow = true;
    scene.add(boardBox);

    // Raised gold/brass edge molding lips
    const trimGeoH = new THREE.BoxGeometry(BOARD_SPAN + 0.62, 0.08, 0.06);
    const trimGeoV = new THREE.BoxGeometry(0.06, 0.08, BOARD_SPAN + 0.62);
    for (const sz of [-1, 1]) {
      const m = new THREE.Mesh(trimGeoH, brassMat);
      m.position.set(0, -0.02, sz * (BOARD_HALF + 0.29));
      scene.add(m);
    }
    for (const sx of [-1, 1]) {
      const m = new THREE.Mesh(trimGeoV, brassMat);
      m.position.set(sx * (BOARD_HALF + 0.29), -0.02, 0);
      scene.add(m);
    }

    // 4 Brass Corner Brackets
    const cornerCapGeo = new THREE.BoxGeometry(0.36, 0.58, 0.36);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cap = new THREE.Mesh(cornerCapGeo, brassMat);
        cap.position.set(sx * (BOARD_HALF + 0.16), -0.28, sz * (BOARD_HALF + 0.16));
        scene.add(cap);
      }
    }

    // Decorative miniature Karadeniz pine trees outside the board corners for collector's diorama charm
    const pineSpots = [
      [-8.3, -7.2],
      [-7.4, -8.3],
      [8.1, -7.6],
      [8.6, 6.8],
      [-8.4, 7.3],
    ];
    for (const [px, pz] of pineSpots) {
      const pine = buildMiniPineTree();
      pine.position.set(px, -0.58, pz);
      pine.scale.setScalar(0.95 + Math.abs(Math.sin(px)) * 0.25);
      scene.add(pine);
    }

    // --- Center Court (Pale Mint #cde6d0) ---
    const centerTex = trackTex(createCenterBoardTexture(maxAniso));
    const centerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CENTER_SPAN, CENTER_SPAN),
      new THREE.MeshStandardMaterial({ map: centerTex, roughness: 0.72, metalness: 0.02 })
    );
    centerMesh.rotation.x = -Math.PI / 2;
    centerMesh.position.y = BOARD_TOP_Y + 0.002;
    centerMesh.receiveShadow = true;
    scene.add(centerMesh);

    // --- Physical 3D Stacked Card Decks on Şans & Kamu Fonu slots ---
    const makeDeckStack = (deck: 'CHANCE' | 'COMMUNITY', x: number, z: number) => {
      const stack = new THREE.Group();
      const topTex = trackTex(createCardDeckTexture(deck, maxAniso));
      const sideMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e6, roughness: 0.7 });
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.45 });
      const deckGeo = new THREE.BoxGeometry(2.12, 0.22, 1.26);
      const mats = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
      const deckMesh = new THREE.Mesh(deckGeo, mats);
      deckMesh.position.y = 0.11;
      deckMesh.castShadow = true;
      deckMesh.receiveShadow = true;
      stack.add(deckMesh);
      stack.position.set(x, BOARD_TOP_Y + 0.005, z);
      stack.rotation.y = Math.PI / 4;
      return stack;
    };
    // Exact center positions matching createCenterBoardTexture(1024)
    const slotOffset = (230 / 1024 - 0.5) * CENTER_SPAN;
    scene.add(makeDeckStack('COMMUNITY', slotOffset, slotOffset));
    scene.add(makeDeckStack('CHANCE', -slotOffset, -slotOffset));

    // --- All 40 Board Squares (Interactive Hitboxes + Real Crisp Artwork) ---
    const pickableMeshes: THREE.Mesh[] = [];
    const ownerStrips = new Map<number, THREE.Mesh>();
    const mortgageOverlays = new Map<number, THREE.Mesh>();

    for (const sq of BOARD_SQUARES) {
      const tf = getSquareTransform(sq.id);
      const tex = trackTex(
        tf.side === 'corner'
          ? createCornerSquareTexture(sq.id, maxAniso)
          : createPropertySquareTexture(sq, maxAniso)
      );
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.68,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const tileMesh = new THREE.Mesh(new THREE.PlaneGeometry(tf.width, tf.depth), mat);
      tileMesh.rotation.x = -Math.PI / 2;
      tileMesh.rotation.z = tf.rotY;
      tileMesh.position.set(tf.x, BOARD_TOP_Y + 0.004, tf.z);
      tileMesh.receiveShadow = true;
      tileMesh.userData = { squareId: sq.id, squareName: sq.name };
      scene.add(tileMesh);
      pickableMeshes.push(tileMesh);

      if (sq.type === 'PROPERTY' || sq.type === 'STATION' || sq.type === 'UTILITY') {
        // Subtle outer enamel ownership marker strip (visible once purchased)
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(tf.width - 0.08, 0.032, 0.095),
          new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.25, clearcoat: 0.6 })
        );
        const stripPosZ = tf.depth / 2 - 0.05;
        const c = Math.cos(tf.rotY);
        const s = Math.sin(tf.rotY);
        strip.position.set(tf.x + stripPosZ * s, BOARD_TOP_Y + 0.018, tf.z + stripPosZ * c);
        strip.rotation.y = tf.rotY;
        strip.visible = false;
        strip.castShadow = true;
        scene.add(strip);
        ownerStrips.set(sq.id, strip);

        // Mortgaged dark translucent tint plate
        const mort = new THREE.Mesh(
          new THREE.PlaneGeometry(tf.width - 0.04, tf.depth - 0.04),
          new THREE.MeshBasicMaterial({
            color: 0x3f1515,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
          })
        );
        mort.rotation.x = -Math.PI / 2;
        mort.rotation.z = tf.rotY;
        mort.position.set(tf.x, BOARD_TOP_Y + 0.009, tf.z);
        mort.visible = false;
        scene.add(mort);
        mortgageOverlays.set(sq.id, mort);
      }
    }

    // --- 3D Jail Bars Rising Over KODES Cell (Square 10) ---
    const jailTf = getSquareTransform(10);
    const jailBarsGroup = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1b2024, metalness: 0.85, roughness: 0.35 });
    const barGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8);
    // Corner posts and thin bars around the inner cell edge so players are clearly visible inside
    for (let i = 0; i <= 4; i++) {
      const x = -0.22 + i * 0.22;
      const bar = new THREE.Mesh(barGeo, ironMat);
      bar.position.set(x, 0.21, -0.66);
      bar.castShadow = true;
      jailBarsGroup.add(bar);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.025, 0.03), ironMat);
    rail.position.set(0.22, 0.42, -0.66);
    jailBarsGroup.add(rail);
    jailBarsGroup.position.set(jailTf.x, BOARD_TOP_Y, jailTf.z);
    scene.add(jailBarsGroup);

    // --- Hover Highlight Ring ---
    const hoverRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.56, 4),
      new THREE.MeshBasicMaterial({
        color: 0xf7d060,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    hoverRing.rotation.x = -Math.PI / 2;
    hoverRing.visible = false;
    scene.add(hoverRing);

    // --- Active Player Beacon Ring (slides beneath current player's pawn) ---
    const activeBeacon = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.38, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    activeBeacon.rotation.x = -Math.PI / 2;
    activeBeacon.position.y = BOARD_TOP_Y + 0.015;
    scene.add(activeBeacon);

    // --- 3D Physical Dice Pair in Center Court ---
    const die1 = build3DDie(maxAniso);
    const die2 = build3DDie(maxAniso);
    die1.position.set(-0.52, BOARD_TOP_Y + 0.31, 0.86);
    die2.position.set(0.48, BOARD_TOP_Y + 0.31, 1.06);
    scene.add(die1, die2);

    // --- Dynamic Buildings (3D Houses & 3D Hotels) and Player Pawns ---
    const buildingsGroup = new THREE.Group();
    scene.add(buildingsGroup);
    const buildingCache = new Map<number, BuildingSlotCache>();

    const pawnsGroup = new THREE.Group();
    scene.add(pawnsGroup);
    const pawnMap = new Map<number, PawnAnimState>();

    const syncBuildings = () => {
      const props = propsRef.current;
      for (const sq of BOARD_SQUARES) {
        const st = props[String(sq.id)];
        const strip = ownerStrips.get(sq.id);
        const mort = mortgageOverlays.get(sq.id);
        if (strip) {
          if (st?.ownerId !== null && st?.ownerId !== undefined) {
            const owner = playersRef.current.find((p) => p.id === st.ownerId);
            if (owner) {
              (strip.material as THREE.MeshPhysicalMaterial).color.set(owner.color);
              strip.visible = true;
            }
          } else {
            strip.visible = false;
          }
        }
        if (mort) {
          mort.visible = Boolean(st?.mortgaged);
        }

        if (sq.type !== 'PROPERTY') continue;
        const houses = st?.houses ?? 0;
        const existing = buildingCache.get(sq.id);
        const nextKey = `${houses}_${sq.colorGroup || ''}`;
        if (existing && existing.key === nextKey) continue;

        if (existing) {
          buildingsGroup.remove(existing.group);
          buildingCache.delete(sq.id);
        }

        if (houses > 0) {
          const grp = new THREE.Group();
          const groupColor = sq.colorGroup ? COLOR_GROUP_META[sq.colorGroup].hex : undefined;
          if (houses >= 5) {
            const hotel = build3DHotel();
            const slot = getBuildingSlotWorld(sq.id, 5, 0);
            hotel.position.set(slot.x, BOARD_TOP_Y + 0.005, slot.z);
            hotel.rotation.y = slot.rotY;
            grp.add(hotel);
          } else {
            for (let i = 0; i < houses; i++) {
              const house = build3DHouse(groupColor);
              const slot = getBuildingSlotWorld(sq.id, houses, i);
              house.position.set(slot.x, BOARD_TOP_Y + 0.005, slot.z);
              house.rotation.y = slot.rotY;
              grp.add(house);
            }
          }
          buildingsGroup.add(grp);
          buildingCache.set(sq.id, { key: nextKey, group: grp, popScale: 0.01 });
        }
      }
    };

    const syncPawns = () => {
      const alivePlayers = playersRef.current.filter((p) => !p.bankrupt);
      const aliveIds = new Set(alivePlayers.map((p) => p.id));

      // Remove bankrupt pawns
      for (const [id, entry] of pawnMap.entries()) {
        if (!aliveIds.has(id)) {
          pawnsGroup.remove(entry.mesh);
          pawnMap.delete(id);
        }
      }

      // Group alive players by square + jail flag for neat spacing
      const bySquare = new Map<string, Player[]>();
      for (const p of alivePlayers) {
        const key = `${p.position}_${p.inJail ? 1 : 0}`;
        const list = bySquare.get(key) ?? [];
        list.push(p);
        bySquare.set(key, list);
      }

      for (const p of alivePlayers) {
        const key = `${p.position}_${p.inJail ? 1 : 0}`;
        const group = bySquare.get(key) ?? [p];
        const slotIndex = group.findIndex((x) => x.id === p.id);
        const slot = getPawnSlotWorld(p.position, Math.max(0, slotIndex), group.length, p.inJail);

        let state = pawnMap.get(p.id);
        if (!state || state.token !== p.token || state.color !== p.color) {
          if (state) pawnsGroup.remove(state.mesh);
          const mesh = build3DPlayerPawn(p.token, p.color);
          mesh.position.set(slot.x, BOARD_TOP_Y + 0.005, slot.z);
          mesh.rotation.y = slot.facingRotY;
          pawnsGroup.add(mesh);
          state = {
            playerId: p.id,
            token: p.token,
            color: p.color,
            mesh,
            logicalSquare: p.position,
            visualSquare: p.position,
            hopQueue: [],
            hopProgress: 1,
            fromX: slot.x,
            fromZ: slot.z,
            toX: slot.x,
            toZ: slot.z,
            inJail: p.inJail,
            facingRotY: slot.facingRotY,
          };
          pawnMap.set(p.id, state);
        } else {
          state.inJail = p.inJail;
          state.facingRotY = slot.facingRotY;
          if (state.logicalSquare !== p.position) {
            // Queue square-by-square hops (or direct jump if sent to jail / long teleport)
            const fwdSteps = (p.position - state.logicalSquare + 40) % 40;
            state.hopQueue = [];
            if (fwdSteps > 0 && fwdSteps <= 14 && !(p.inJail && p.position === 10)) {
              for (let s = 1; s <= fwdSteps; s++) {
                state.hopQueue.push((state.logicalSquare + s) % 40);
              }
            } else {
              state.hopQueue.push(p.position);
            }
            state.logicalSquare = p.position;
          }
          // If idle on destination square, gently update slot spacing
          if (state.hopQueue.length === 0 && state.hopProgress >= 1) {
            state.toX = slot.x;
            state.toZ = slot.z;
          }
        }
      }
    };

    const syncAll = () => {
      syncBuildings();
      syncPawns();
    };
    syncSceneRef.current = syncAll;
    syncAll();

    // --- Pointer Raycasting (Hover & Click to inspect Property Deed) ---
    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(pickableMeshes, false);
      if (hits.length > 0) {
        const hit = hits[0].object;
        const sqId = hit.userData.squareId as number;
        const tf = getSquareTransform(sqId);
        hoverRing.position.set(tf.x, BOARD_TOP_Y + 0.016, tf.z);
        hoverRing.scale.set(
          tf.side === 'corner' ? 1.55 : 0.96,
          tf.side === 'corner' ? 1.55 : 1.48,
          1
        );
        hoverRing.rotation.z = Math.PI / 4 + tf.rotY;
        hoverRing.visible = true;
        setHoveredSquareName(String(hit.userData.squareName || ''));
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoverRing.visible = false;
        setHoveredSquareName(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      if (dx > 6 || dy > 6) return; // ignore orbit drag
      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(pickableMeshes, false);
      if (hits.length > 0) {
        const sqId = hits[0].object.userData.squareId as number;
        onSelectSquareRef.current(sqId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Handle resize cleanly
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(240, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // --- Animation Loop with Software-WebGL Pacing ---
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta());
      const elapsed = clock.elapsedTime;

      // 0. Smooth real-world time-of-day 3D lighting mood transition
      const mood = DAY_PHASE_INFO[dayPhaseRef.current];
      const moodLerp = Math.min(1, dt * 2.5);
      _targetColor.setHex(mood.bgHex);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetColor, moodLerp);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetColor, moodLerp);
        scene.fog.density = THREE.MathUtils.damp(scene.fog.density, mood.fogDensity, 3, dt);
      }
      _targetColor.setHex(mood.keyColor);
      keyLight.color.lerp(_targetColor, moodLerp);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, mood.keyIntensity, 3, dt);
      keyLight.position.x = THREE.MathUtils.damp(keyLight.position.x, mood.keyPos[0], 2.2, dt);
      keyLight.position.y = THREE.MathUtils.damp(keyLight.position.y, mood.keyPos[1], 2.2, dt);
      keyLight.position.z = THREE.MathUtils.damp(keyLight.position.z, mood.keyPos[2], 2.2, dt);

      _targetColor.setHex(mood.hemiSky);
      hemi.color.lerp(_targetColor, moodLerp);
      _targetColor.setHex(mood.hemiGround);
      hemi.groundColor.lerp(_targetColor, moodLerp);
      hemi.intensity = THREE.MathUtils.damp(hemi.intensity, mood.hemiIntensity, 3, dt);

      _targetColor.setHex(mood.rimColor);
      rimLight.color.lerp(_targetColor, moodLerp);
      rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, mood.rimIntensity, 3, dt);
      renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, mood.exposure, 3, dt);

      // Warm glowing windows on 3D houses & hotels at dusk/night
      for (const cache of buildingCache.values()) {
        cache.group.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mat && mat.emissive && mat.emissiveIntensity > 0.01 && mat.emissive.r > 0.5) {
              mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, mood.windowGlow, 3, dt);
            }
          }
        });
      }

      // 1. Animate newly built 3D houses & hotels springing cleanly up from y=0
      for (const cache of buildingCache.values()) {
        if (cache.popScale < 1) {
          cache.popScale = THREE.MathUtils.damp(cache.popScale, 1, 10, dt);
          if (cache.popScale > 0.996) cache.popScale = 1;
          cache.group.scale.set(1, Math.max(0.01, cache.popScale), 1);
        }
      }

      // 2. Animate 3D player pawn square-by-square hopping arcs
      for (const st of pawnMap.values()) {
        if (st.hopProgress < 1) {
          st.hopProgress = Math.min(1, st.hopProgress + dt * 5.2);
          const t = st.hopProgress;
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const x = THREE.MathUtils.lerp(st.fromX, st.toX, ease);
          const z = THREE.MathUtils.lerp(st.fromZ, st.toZ, ease);
          const arcY = Math.sin(t * Math.PI) * 0.72;
          st.mesh.position.set(x, BOARD_TOP_Y + 0.005 + arcY, z);
          const squash = t > 0.85 ? 1 - Math.sin(((t - 0.85) / 0.15) * Math.PI) * 0.12 : 1;
          st.mesh.scale.set(1.06 / Math.sqrt(squash), 1.06 * squash, 1.06 / Math.sqrt(squash));
        } else if (st.hopQueue.length > 0) {
          const nextSq = st.hopQueue.shift()!;
          const isFinal = st.hopQueue.length === 0;
          const slot = isFinal
            ? getPawnSlotWorld(nextSq, 0, 1, st.inJail)
            : getPawnSlotWorld(nextSq, 0, 1, false);
          st.fromX = st.mesh.position.x;
          st.fromZ = st.mesh.position.z;
          st.toX = slot.x;
          st.toZ = slot.z;
          st.visualSquare = nextSq;
          st.hopProgress = 0;
          // If final square has multiple players, re-run slot calculation cleanly
          if (isFinal) {
            const others = playersRef.current.filter(
              (p) => !p.bankrupt && p.position === nextSq && p.inJail === st.inJail
            );
            const idx = others.findIndex((p) => p.id === st.playerId);
            const finalSlot = getPawnSlotWorld(nextSq, Math.max(0, idx), Math.max(1, others.length), st.inJail);
            st.toX = finalSlot.x;
            st.toZ = finalSlot.z;
            st.facingRotY = finalSlot.facingRotY;
          }
        } else {
          // Gentle settle to assigned slot
          const nx = THREE.MathUtils.damp(st.mesh.position.x, st.toX, 8, dt);
          const nz = THREE.MathUtils.damp(st.mesh.position.z, st.toZ, 8, dt);
          st.mesh.position.set(nx, BOARD_TOP_Y + 0.005, nz);
          st.mesh.rotation.y = THREE.MathUtils.damp(st.mesh.rotation.y, st.facingRotY, 8, dt);
          st.mesh.scale.setScalar(1.06);
        }
      }

      // Active player floor beacon
      const activePawn = pawnMap.get(currentPlayerRef.current.id);
      if (activePawn) {
        activeBeacon.visible = true;
        activeBeacon.position.set(
          activePawn.mesh.position.x,
          BOARD_TOP_Y + 0.015,
          activePawn.mesh.position.z
        );
        (activeBeacon.material as THREE.MeshBasicMaterial).color.set(currentPlayerRef.current.color);
        const s = 1 + Math.sin(elapsed * 3.5) * 0.08;
        activeBeacon.scale.set(s, s, 1);
      } else {
        activeBeacon.visible = false;
      }

      // 3. Animate physical 3D dice tumbling & settling cleanly to exact [d1, d2]
      const [d1, d2] = diceRef.current;
      if (diceRollingRef.current) {
        die1.rotation.x += dt * 14;
        die1.rotation.y += dt * 11;
        die1.rotation.z += dt * 7;
        die2.rotation.x += dt * 12;
        die2.rotation.y += dt * 15;
        die2.rotation.z -= dt * 9;
        die1.position.y = BOARD_TOP_Y + 0.31 + Math.abs(Math.sin(elapsed * 13)) * 0.95;
        die2.position.y = BOARD_TOP_Y + 0.31 + Math.abs(Math.sin(elapsed * 12 + 1.1)) * 0.9;
      } else {
        _dieTargetQuat1.setFromEuler(getDieTopRotation(d1));
        _dieTargetQuat2.setFromEuler(getDieTopRotation(d2));
        die1.quaternion.slerp(_dieTargetQuat1, Math.min(1, dt * 10));
        die2.quaternion.slerp(_dieTargetQuat2, Math.min(1, dt * 10));
        die1.position.y = THREE.MathUtils.damp(die1.position.y, BOARD_TOP_Y + 0.31, 10, dt);
        die2.position.y = THREE.MathUtils.damp(die2.position.y, BOARD_TOP_Y + 0.31, 10, dt);
      }

      // 4. Smooth camera presets
      const preset = cameraPresetRef.current;
      if (transitionActiveRef.current || preset === 'follow') {
        if (preset === 'isometric') {
          _camTargetPos.set(0, 13.8, 13.4);
          _camTargetLook.set(0, 0, 0.2);
        } else if (preset === 'top') {
          _camTargetPos.set(0, 19.6, 0.6);
          _camTargetLook.set(0, 0, 0);
        } else if (activePawn) {
          const tf = getSquareTransform(currentPlayerRef.current.position);
          _camTargetLook.set(activePawn.mesh.position.x, 0.25, activePawn.mesh.position.z);
          _camTargetPos.set(
            activePawn.mesh.position.x + tf.outX * 4.6,
            5.2,
            activePawn.mesh.position.z + tf.outZ * 4.6
          );
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, 5, dt);
        if (
          preset !== 'follow' &&
          camera.position.distanceTo(_camTargetPos) < 0.08 &&
          controls.target.distanceTo(_camTargetLook) < 0.05
        ) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) frameId = window.setTimeout(tick, 20);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      for (const tex of disposableTextures) tex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material?.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="game-board-frame w-full aspect-square mx-auto rounded-lg bg-[#173626] border border-[#c9a24b]/40 flex items-center justify-center p-6 text-center text-[#f7f2e8]">
        <div className="space-y-2">
          <p className="text-base font-bold">3D görünüm bu cihazda başlatılamadı</p>
          <p className="text-xs text-[#cde6d0]/80">
            Üst menüden 2D görünümüne geçerek oyuna kesintisiz devam edebilirsiniz.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-board-frame relative w-full aspect-square mx-auto rounded-lg overflow-hidden bg-[#163325] border-2 border-[#c9a24b]/40 shadow-[0_24px_60px_rgba(0,0,0,0.58)] select-none">
      {/* Isolated WebGL canvas container (zero backdrop-filter over canvas) */}
      <div ref={mountRef} className="w-full h-full touch-none" />

      {/* Quiet top-left hovered square / pot info */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-2 z-10">
        {hoveredSquareName && (
          <div className="px-2.5 py-1 rounded bg-[#0f2419]/92 border border-[#c9a24b]/45 text-[11px] font-bold text-[#f7f2e8] shadow-md">
            {hoveredSquareName}
          </div>
        )}
        {houseRulesFreeParking && (
          <div className="px-2.5 py-1 rounded bg-[#0f2419]/92 border border-[#cde6d0]/30 text-[11px] font-bold text-[#f5d682] tabular-nums shadow-md">
            Otopark: {formatMoney(freeParkingPot)}
          </div>
        )}
      </div>

      {/* Subtle bottom-left last move toast */}
      {lastLog && dockCollapsed && (
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 max-w-[65%] z-10">
          <p className="text-[10.5px] font-semibold text-[#f7f2e8] bg-[#0f2419]/92 border border-[#cde6d0]/25 px-2.5 py-1 rounded truncate shadow">
            {lastLog.text}
          </p>
        </div>
      )}

      {/* Collapsible bottom center camera dock (no side-panel clutter covering the 3D board) */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-t bg-[#0f2419]/92 border border-b-0 border-[#c9a24b]/35 text-[10px] font-semibold text-[#e6c97c] hover:bg-[#193b2a] cursor-pointer whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3 h-3" />
              <span>Kamera</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              <span>Gizle</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0f2419]/94 border border-[#c9a24b]/40 shadow-xl">
            <button
              type="button"
              onClick={() => setCameraPreset('isometric')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                cameraPreset === 'isometric'
                  ? 'bg-[#c9a24b] text-[#0c261b]'
                  : 'text-[#e8e2d2] hover:bg-[#1c402e]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => setCameraPreset('top')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                cameraPreset === 'top'
                  ? 'bg-[#c9a24b] text-[#0c261b]'
                  : 'text-[#e8e2d2] hover:bg-[#1c402e]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Üstten</span>
            </button>
            <button
              type="button"
              onClick={() => setCameraPreset('follow')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                cameraPreset === 'follow'
                  ? 'bg-[#c9a24b] text-[#0c261b]'
                  : 'text-[#e8e2d2] hover:bg-[#1c402e]'
              }`}
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>Takip</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
