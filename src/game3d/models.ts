// Composite multi-part 3D procedural models (THREE.Group) for Karadeniz Monopoly 3D:
// - 3D House (emerald Karadeniz cottage with stone plinth, gable roof, chimney, porch & lit windows)
// - 3D Hotel (grand crimson boutique hotel with marble podium, pilasters, hipped roof, turret & spire)
// - All 6 Karadeniz Player Character Pawns mounted on turned-brass enamel bases:
//     cay (İnce Belli Çay), taka (Taka Boat), kemence (Kemençe), kasket (Flat Cap), findik (Hazelnut), jip (Yayla Jipi)
// - 3D Physical Dice (6 pip face materials)
// - 3D Stacked Card Decks & Miniature Pine Trees for tabletop polish

import * as THREE from 'three';
import type { TokenId } from '../game/types';
import { createDieFaceTexture } from './textures';

function enableShadows(group: THREE.Object3D): void {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

/** Shared extruded gable roof prism centered on XZ, sitting at y = 0. */
function makeGableRoofGeometry(width: number, height: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, height);
  shape.lineTo(width / 2, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 3D Karadeniz House (bottom-center pivot at y = 0).
 * Emerald-green wooden cottage with stone plinth, cream walls, overhanging pitched roof,
 * chimney, front door, and warm lit windows.
 */
export function build3DHouse(colorHex?: string): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x6f7378, roughness: 0.88, metalness: 0.05 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e8f4e, roughness: 0.62, metalness: 0.08 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4efe3, roughness: 0.72, metalness: 0.02 });
  const roofMat = new THREE.MeshStandardMaterial({
    color: colorHex ? new THREE.Color(colorHex).multiplyScalar(0.75) : 0x126636,
    roughness: 0.42,
    metalness: 0.14,
  });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.65, metalness: 0.05 });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a1,
    emissive: 0xffb84d,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.1,
  });
  const chimneyMat = new THREE.MeshStandardMaterial({ color: 0x9b3e2e, roughness: 0.82, metalness: 0.04 });

  // Stone foundation plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.045, 0.23), baseMat);
  plinth.position.y = 0.0225;
  g.add(plinth);

  // Main cottage walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.145, 0.2), wallMat);
  body.position.y = 0.045 + 0.0725;
  g.add(body);

  // Corner timber trims
  const trimGeo = new THREE.BoxGeometry(0.018, 0.148, 0.018);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(trimGeo, trimMat);
      post.position.set(sx * 0.09, 0.118, sz * 0.097);
      g.add(post);
    }
  }

  // Overhanging pitched gable roof
  const roof = new THREE.Mesh(makeGableRoofGeometry(0.235, 0.115, 0.245), roofMat);
  roof.position.y = 0.188;
  g.add(roof);

  // Roof ridge beam
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.26), trimMat);
  ridge.position.y = 0.302;
  g.add(ridge);

  // Brick chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.095, 0.042), chimneyMat);
  chimney.position.set(0.058, 0.26, -0.045);
  g.add(chimney);

  // Door facing center (-Z) and front (+Z)
  const doorGeo = new THREE.BoxGeometry(0.052, 0.088, 0.012);
  const doorBack = new THREE.Mesh(doorGeo, doorMat);
  doorBack.position.set(0, 0.089, -0.102);
  g.add(doorBack);

  // Porch step
  const step = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.018, 0.032), baseMat);
  step.position.set(0, 0.009, -0.118);
  g.add(step);

  // Warm recessed lit windows on both flanks and front/back
  const winGeoSide = new THREE.BoxGeometry(0.01, 0.052, 0.052);
  for (const sx of [-1, 1]) {
    const win1 = new THREE.Mesh(winGeoSide, windowMat);
    win1.position.set(sx * 0.094, 0.125, -0.038);
    g.add(win1);
    const win2 = new THREE.Mesh(winGeoSide, windowMat);
    win2.position.set(sx * 0.094, 0.125, 0.04);
    g.add(win2);
  }
  const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.052, 0.01), windowMat);
  winFront.position.set(0, 0.132, 0.102);
  g.add(winFront);

  // Keep house compact enough for 4 side-by-side on a 1.0-wide property band
  g.scale.setScalar(0.95);
  enableShadows(g);
  return g;
}

/**
 * 3D Karadeniz Grand Hotel (bottom-center pivot at y = 0).
 * Crimson-red boutique resort hotel with marble podium, multi-story wings,
 * glowing window rows, arched brass entrance canopy, hipped roof, and golden spire.
 */
export function build3DHotel(): THREE.Group {
  const g = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe9e3d5, roughness: 0.45, metalness: 0.08 });
  const redWallMat = new THREE.MeshStandardMaterial({ color: 0xb92228, roughness: 0.48, metalness: 0.14 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x6f1015, roughness: 0.36, metalness: 0.25 });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe4be62,
    roughness: 0.22,
    metalness: 0.9,
    clearcoat: 0.6,
  });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffebb8,
    emissive: 0xffba42,
    emissiveIntensity: 0.78,
    roughness: 0.18,
    metalness: 0.12,
  });

  // Stepped marble podium
  const podium1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.045, 0.32), marbleMat);
  podium1.position.y = 0.0225;
  g.add(podium1);

  // Main hotel body (wide wings)
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.25, 0.26), redWallMat);
  mainBody.position.y = 0.045 + 0.125;
  g.add(mainBody);

  // Central penthouse tower
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.17, 0.29), redWallMat);
  tower.position.y = 0.295 + 0.085;
  g.add(tower);

  // Marble cornice moldings
  const corniceLow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.022, 0.29), marbleMat);
  corniceLow.position.y = 0.30;
  g.add(corniceLow);
  const corniceTop = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.02, 0.32), goldMat);
  corniceTop.position.y = 0.468;
  g.add(corniceTop);

  // Hipped roofs over side wings
  const wingRoofGeo = new THREE.ConeGeometry(0.22, 0.11, 4);
  wingRoofGeo.rotateY(Math.PI / 4);
  for (const sx of [-1, 1]) {
    const wr = new THREE.Mesh(wingRoofGeo, darkRoofMat);
    wr.scale.set(1.0, 1.0, 0.95);
    wr.position.set(sx * 0.205, 0.365, 0);
    g.add(wr);
  }

  // Grand central pyramid roof + gold finial spire
  const centerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.245, 0.18, 4), darkRoofMat);
  centerRoof.rotation.y = Math.PI / 4;
  centerRoof.position.y = 0.568;
  g.add(centerRoof);

  const spireBase = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), goldMat);
  spireBase.position.y = 0.665;
  g.add(spireBase);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.095, 8), goldMat);
  spire.position.y = 0.725;
  g.add(spire);

  // Grand golden canopy awning facing both sides
  const canopyGeo = new THREE.BoxGeometry(0.16, 0.024, 0.075);
  for (const sz of [-1, 1]) {
    const canopy = new THREE.Mesh(canopyGeo, goldMat);
    canopy.position.set(0, 0.125, sz * 0.162);
    g.add(canopy);
  }

  // Glowing lit windows grid on both front/back faces
  const winGeo = new THREE.BoxGeometry(0.048, 0.052, 0.01);
  for (const sz of [-1, 1]) {
    for (let row = 0; row < 2; row++) {
      for (const cx of [-0.23, -0.145, 0.145, 0.23]) {
        const w = new THREE.Mesh(winGeo, winMat);
        w.position.set(cx, 0.12 + row * 0.095, sz * 0.132);
        g.add(w);
      }
    }
    // Upper tower windows
    for (const cx of [-0.075, 0, 0.075]) {
      const tw = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.01), winMat);
      tw.position.set(cx, 0.39, sz * 0.147);
      g.add(tw);
    }
  }

  g.scale.setScalar(0.92);
  enableShadows(g);
  return g;
}

/** Shared turned-brass enamel pedestal base for all 6 Karadeniz player characters. */
function buildPawnBase(playerColor: string): THREE.Group {
  const base = new THREE.Group();
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9b35a,
    roughness: 0.24,
    metalness: 0.92,
    clearcoat: 0.5,
  });
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(playerColor),
    roughness: 0.26,
    metalness: 0.18,
    clearcoat: 0.9,
  });

  // Lathe pedestal profile seated strictly at y = 0
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.21, 0),
    new THREE.Vector2(0.22, 0.028),
    new THREE.Vector2(0.185, 0.068),
    new THREE.Vector2(0.145, 0.095),
    new THREE.Vector2(0, 0.095),
  ];
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), brassMat);
  base.add(pedestal);

  // Colored enamel player-identity collar ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.026, 12, 28), enamelMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.065;
  base.add(ring);

  return base;
}

/**
 * Builds one of the 6 authentic 3D Karadeniz player character figurines,
 * mounted flush on a weighted turned-brass player base (pivot at bottom-center y = 0).
 */
export function build3DPlayerPawn(token: TokenId, playerColor: string): THREE.Group {
  const root = new THREE.Group();
  const base = buildPawnBase(playerColor);
  root.add(base);

  const fig = new THREE.Group();
  fig.position.y = 0.095;

  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xe3bd60, metalness: 0.9, roughness: 0.2 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3318, roughness: 0.45, metalness: 0.08 });

  if (token === 'cay') {
    // İnce Belli Çay: porcelain saucer, tulip glass, rich ruby-amber tea & spoon
    const saucerMat = new THREE.MeshPhysicalMaterial({ color: 0xf7f5ef, roughness: 0.22, clearcoat: 0.8 });
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.11, 0.032, 24), saucerMat);
    saucer.position.y = 0.016;
    fig.add(saucer);

    // Saucer rim accent in player color
    const saucerTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.01, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.3 })
    );
    saucerTrim.rotation.x = Math.PI / 2;
    saucerTrim.position.y = 0.032;
    fig.add(saucerTrim);

    // Iconic tulip glass profile (LatheGeometry)
    const tulipProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.085, 0),
      new THREE.Vector2(0.095, 0.08),
      new THREE.Vector2(0.062, 0.19),
      new THREE.Vector2(0.098, 0.34),
      new THREE.Vector2(0.106, 0.385),
    ];
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1,
    });
    const glass = new THREE.Mesh(new THREE.LatheGeometry(tulipProfile, 24), glassMat);
    glass.position.y = 0.032;
    fig.add(glass);

    // Ruby-amber Black Sea tea core
    const teaProfile = [
      new THREE.Vector2(0, 0.01),
      new THREE.Vector2(0.078, 0.01),
      new THREE.Vector2(0.086, 0.08),
      new THREE.Vector2(0.054, 0.19),
      new THREE.Vector2(0.084, 0.31),
      new THREE.Vector2(0, 0.31),
    ];
    const teaMat = new THREE.MeshPhysicalMaterial({
      color: 0xa12312,
      emissive: 0x3b0904,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      clearcoat: 1,
    });
    const tea = new THREE.Mesh(new THREE.LatheGeometry(teaProfile, 20), teaMat);
    tea.position.y = 0.032;
    fig.add(tea);

    // Silver spoon leaning inside
    const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.42, 8), goldMat);
    spoon.position.set(0.048, 0.25, 0);
    spoon.rotation.z = -0.22;
    fig.add(spoon);
  } else if (token === 'taka') {
    // Black Sea Wooden Taka Fishing Boat
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-0.095, -0.21);
    hullShape.quadraticCurveTo(-0.115, 0, -0.08, 0.17);
    hullShape.quadraticCurveTo(0, 0.24, 0.08, 0.17);
    hullShape.quadraticCurveTo(0.115, 0, 0.095, -0.21);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.125,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    hullGeo.rotateX(-Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, darkWoodMat);
    hull.position.y = 0.02;
    fig.add(hull);

    // Painted hull stripe
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.022, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xede5d3, roughness: 0.65 })
    );
    deck.position.y = 0.145;
    fig.add(deck);

    // Wheelhouse cabin
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.125, 0.135, 0.13),
      new THREE.MeshStandardMaterial({ color: 0x1e5c82, roughness: 0.45 })
    );
    cabin.position.set(0, 0.215, -0.04);
    fig.add(cabin);
    const cabinRoof = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.024, 0.155),
      new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.4 })
    );
    cabinRoof.position.set(0, 0.285, -0.04);
    fig.add(cabinRoof);

    // Wooden mast & billowing cream sail
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.36, 10), darkWoodMat);
    mast.position.set(0, 0.32, 0.09);
    fig.add(mast);
    const sail = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.16, 0.018),
      new THREE.MeshStandardMaterial({ color: 0xfdf8ec, roughness: 0.72 })
    );
    sail.position.set(0, 0.37, 0.105);
    fig.add(sail);
  } else if (token === 'kemence') {
    // Trabzon Kemençe (vertical pear/oval carved walnut body + neck + pegbox + strings + bow)
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.26, 0.085), darkWoodMat);
    body.position.y = 0.15;
    fig.add(body);
    const soundboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.132, 0.235, 0.016),
      new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.5 })
    );
    soundboard.position.set(0, 0.15, 0.042);
    fig.add(soundboard);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.02), darkWoodMat);
    bridge.position.set(0, 0.11, 0.056);
    fig.add(bridge);

    // Neck + pegbox
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.17, 0.052), darkWoodMat);
    neck.position.set(0, 0.36, 0);
    fig.add(neck);
    const pegbox = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.09, 0.065), darkWoodMat);
    pegbox.position.set(0, 0.48, 0);
    fig.add(pegbox);

    // 3 brass strings
    const strGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.38, 6);
    for (const sx of [-0.022, 0, 0.022]) {
      const s = new THREE.Mesh(strGeo, goldMat);
      s.position.set(sx, 0.28, 0.055);
      fig.add(s);
    }

    // Diagonal bow resting beside it
    const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), darkWoodMat);
    bow.position.set(0.105, 0.25, 0.04);
    bow.rotation.z = -0.35;
    fig.add(bow);
  } else if (token === 'kasket') {
    // Classic Black Sea Tweed Flat Cap
    const tweedMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.86, metalness: 0.04 });
    const brimMat = new THREE.MeshStandardMaterial({ color: 0x252e38, roughness: 0.72, metalness: 0.08 });

    // Crown dome
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 14), tweedMat);
    crown.scale.set(1.05, 0.62, 1.25);
    crown.position.set(0, 0.13, -0.02);
    fig.add(crown);

    // Forward sloped visor bill
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.032, 18), brimMat);
    visor.scale.set(1.0, 1, 0.9);
    visor.position.set(0, 0.075, 0.115);
    visor.rotation.x = 0.18;
    fig.add(visor);

    // Top button
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), goldMat);
    btn.position.set(0, 0.23, -0.02);
    fig.add(btn);

    // Decorative hatband
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.138, 0.015, 8, 24),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(playerColor), roughness: 0.5 })
    );
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.095, -0.01);
    fig.add(band);
  } else if (token === 'findik') {
    // Giresun Hazelnut nestled in ruffled green leafy husk
    const nutMat = new THREE.MeshPhysicalMaterial({ color: 0x7b451e, roughness: 0.32, clearcoat: 0.55 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xd4b183, roughness: 0.7 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.62 });

    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.138, 20, 18), nutMat);
    nut.scale.set(1.0, 1.18, 1.0);
    nut.position.y = 0.18;
    fig.add(nut);

    // Pale pointed top cap
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.08, 16), tipMat);
    tip.position.y = 0.35;
    fig.add(tip);

    // Ruffled green husk leaves hugging the base
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 6), leafMat);
      leaf.position.set(Math.cos(ang) * 0.105, 0.11, Math.sin(ang) * 0.105);
      leaf.rotation.z = -Math.cos(ang) * 0.45;
      leaf.rotation.x = Math.sin(ang) * 0.45;
      fig.add(leaf);
    }
  } else {
    // Yayla Jipi (4x4 off-road highland jeep)
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(playerColor),
      roughness: 0.28,
      metalness: 0.35,
      clearcoat: 0.85,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.88 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xaad8f2, roughness: 0.12, metalness: 0.25 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd9dee3, metalness: 0.9, roughness: 0.18 });

    // Chassis lower body
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.115, 0.35), bodyMat);
    chassis.position.y = 0.115;
    fig.add(chassis);

    // Cab & roof
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.105, 0.21), glassMat);
    cab.position.set(0, 0.215, -0.025);
    fig.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.026, 0.225), bodyMat);
    roof.position.set(0, 0.278, -0.025);
    fig.add(roof);

    // Roof rack bars
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.02, 0.18), chromeMat);
    rack.position.set(0, 0.3, -0.025);
    fig.add(rack);

    // 4 rugged tires
    const wheelGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.052, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const sx of [-1, 1]) {
      for (const sz of [-0.115, 0.115]) {
        const w = new THREE.Mesh(wheelGeo, tireMat);
        w.position.set(sx * 0.115, 0.062, sz);
        fig.add(w);
      }
    }

    // Spare wheel mounted on rear
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.036, 14), tireMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 0.15, -0.185);
    fig.add(spare);

    // Glowing front headlights
    const lightMat = new THREE.MeshStandardMaterial({
      color: 0xfff5d6,
      emissive: 0xffe49e,
      emissiveIntensity: 0.9,
      roughness: 0.15,
    });
    for (const sx of [-0.068, 0.068]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.015, 12), lightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(sx, 0.125, 0.18);
      fig.add(hl);
    }
  }

  root.add(fig);
  root.scale.setScalar(1.06);
  enableShadows(root);
  return root;
}

/**
 * 3D physical die with crisp pip CanvasTextures on all 6 faces:
 * +Y=1, -Y=6, +X=2, -X=5, +Z=3, -Z=4
 */
export function build3DDie(anisotropy: number): THREE.Mesh {
  const faces = [2, 5, 1, 6, 3, 4]; // Three.js BoxGeometry material order: +X, -X, +Y, -Y, +Z, -Z
  const mats = faces.map(
    (v) =>
      new THREE.MeshPhysicalMaterial({
        map: createDieFaceTexture(v, anisotropy),
        roughness: 0.24,
        metalness: 0.04,
        clearcoat: 0.65,
      })
  );
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), mats);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Euler rotation that brings face value (1..6) straight up onto +Y. */
export function getDieTopRotation(value: number): THREE.Euler {
  switch (value) {
    case 1:
      return new THREE.Euler(0, 0, 0);
    case 6:
      return new THREE.Euler(Math.PI, 0, 0);
    case 2:
      return new THREE.Euler(0, 0, Math.PI / 2);
    case 5:
      return new THREE.Euler(0, 0, -Math.PI / 2);
    case 3:
      return new THREE.Euler(-Math.PI / 2, 0, 0);
    case 4:
      return new THREE.Euler(Math.PI / 2, 0, 0);
    default:
      return new THREE.Euler(0, 0, 0);
  }
}

/** Small Black Sea pine accent tree for the outer parlor tabletop framing. */
export function buildMiniPineTree(): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.085, 0.38, 10),
    new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.9 })
  );
  trunk.position.y = 0.19;
  g.add(trunk);

  const foliageColors = [0x1c5e3a, 0x246f46, 0x2c8353];
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.36 - i * 0.08, 0.44 - i * 0.05, 8),
      new THREE.MeshStandardMaterial({ color: foliageColors[i], roughness: 0.78 })
    );
    cone.position.y = 0.44 + i * 0.25;
    g.add(cone);
  }
  enableShadows(g);
  return g;
}
