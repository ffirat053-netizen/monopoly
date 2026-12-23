// Zero-404 procedural CanvasTexture generators for Karadeniz Monopoly 3D
// All albedo textures use SRGBColorSpace and maximum anisotropy for crisp grazing angles.

import * as THREE from 'three';
import { COLOR_GROUP_META, formatMoney } from '../game/boardData';
import type { SquareData } from '../game/types';

function applyTextureQuality(tex: THREE.CanvasTexture, anisotropy: number): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

/** Draws a crisp tile texture for any non-corner square (local -Z = top of canvas = center color band). */
export function createPropertySquareTexture(
  sq: SquareData,
  anisotropy: number
): THREE.CanvasTexture {
  const cw = 320;
  const ch = 528;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;

  // Classic pale mint Monopoly card paper
  ctx.fillStyle = '#ddeee0';
  ctx.fillRect(0, 0, cw, ch);

  // Subtle paper grain speckles
  ctx.fillStyle = 'rgba(20, 50, 32, 0.03)';
  for (let i = 0; i < 180; i++) {
    const gx = (i * 97) % cw;
    const gy = (i * 173) % ch;
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Thick black border
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, cw - 8, ch - 8);

  if (sq.type === 'PROPERTY' && sq.colorGroup) {
    const meta = COLOR_GROUP_META[sq.colorGroup];
    const bandH = 116;
    ctx.fillStyle = meta.hex;
    ctx.fillRect(6, 6, cw - 12, bandH);
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(4, bandH + 6);
    ctx.lineTo(cw - 4, bandH + 6);
    ctx.stroke();

    // Name
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 33px "Plus Jakarta Sans", sans-serif';
    const lines = wrapText(ctx, sq.name.toLocaleUpperCase('tr-TR'), cw - 34);
    const startY = 186 - (lines.length - 1) * 18;
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, cw / 2, startY + idx * 38);
    });

    // Region caption
    if (sq.region) {
      ctx.fillStyle = '#335240';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sq.region, cw / 2, 298);
    }

    // Price
    if (sq.price) {
      ctx.fillStyle = '#111111';
      ctx.font = '800 34px "JetBrains Mono", monospace';
      ctx.fillText(formatMoney(sq.price), cw / 2, ch - 52);
    }
  } else if (sq.type === 'STATION') {
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
    const lines = wrapText(ctx, sq.name.toLocaleUpperCase('tr-TR'), cw - 28);
    lines.forEach((ln, idx) => ctx.fillText(ln, cw / 2, 68 + idx * 36));

    // Stylized ferry/train/airport emblem
    ctx.save();
    ctx.translate(cw / 2, 275);
    ctx.fillStyle = '#1a2d3d';
    if (sq.id === 35) {
      // Plane icon
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(18, -12);
      ctx.lineTo(86, 18);
      ctx.lineTo(86, 36);
      ctx.lineTo(16, 18);
      ctx.lineTo(14, 62);
      ctx.lineTo(38, 78);
      ctx.lineTo(38, 90);
      ctx.lineTo(0, 80);
      ctx.lineTo(-38, 90);
      ctx.lineTo(-38, 78);
      ctx.lineTo(-14, 62);
      ctx.lineTo(-16, 18);
      ctx.lineTo(-86, 36);
      ctx.lineTo(-86, 18);
      ctx.lineTo(-18, -12);
      ctx.closePath();
      ctx.fill();
    } else {
      // Black Sea steamer / ferry silhouette
      ctx.fillRect(-52, -10, 104, 34);
      ctx.fillRect(-30, -40, 60, 32);
      ctx.fillStyle = '#c43b31';
      ctx.fillRect(-14, -76, 28, 38);
      ctx.fillStyle = '#1a2d3d';
      ctx.beginPath();
      ctx.moveTo(-88, 24);
      ctx.lineTo(88, 24);
      ctx.lineTo(66, 62);
      ctx.lineTo(-66, 62);
      ctx.closePath();
      ctx.fill();
      // Waves
      ctx.strokeStyle = '#1e6e8c';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-78, 78);
      ctx.quadraticCurveTo(-40, 66, 0, 78);
      ctx.quadraticCurveTo(40, 90, 78, 78);
      ctx.stroke();
    }
    ctx.restore();

    if (sq.price) {
      ctx.fillStyle = '#111111';
      ctx.font = '800 33px "JetBrains Mono", monospace';
      ctx.fillText(formatMoney(sq.price), cw / 2, ch - 52);
    }
  } else if (sq.type === 'UTILITY') {
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 31px "Plus Jakarta Sans", sans-serif';
    const lines = wrapText(ctx, sq.name.toLocaleUpperCase('tr-TR'), cw - 30);
    lines.forEach((ln, idx) => ctx.fillText(ln, cw / 2, 72 + idx * 38));

    ctx.save();
    ctx.translate(cw / 2, 275);
    if (sq.id === 12) {
      // HES Lightning bulb
      ctx.fillStyle = '#f5b82e';
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, -18, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a6872';
      ctx.fillRect(-24, 34, 48, 34);
      ctx.strokeRect(-24, 34, 48, 34);
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.moveTo(6, -50);
      ctx.lineTo(-18, -10);
      ctx.lineTo(2, -10);
      ctx.lineTo(-8, 22);
      ctx.lineTo(20, -22);
      ctx.lineTo(0, -22);
      ctx.closePath();
      ctx.fill();
    } else {
      // Water drop / faucet
      ctx.fillStyle = '#2196f3';
      ctx.strokeStyle = '#0d47a1';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.bezierCurveTo(64, 4, 62, 66, 0, 66);
      ctx.bezierCurveTo(-62, 66, -64, 4, 0, -76);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(-20, 12, 10, 22, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (sq.price) {
      ctx.fillStyle = '#111111';
      ctx.font = '800 33px "JetBrains Mono", monospace';
      ctx.fillText(formatMoney(sq.price), cw / 2, ch - 52);
    }
  } else if (sq.type === 'CHANCE') {
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 42px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ŞANS', cw / 2, 74);

    ctx.fillStyle = '#f4801f';
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 10;
    ctx.font = '900 260px Georgia, serif';
    ctx.strokeText('?', cw / 2, 300);
    ctx.fillText('?', cw / 2, 300);
  } else if (sq.type === 'COMMUNITY') {
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KAMU', cw / 2, 60);
    ctx.fillText('FONU', cw / 2, 98);

    // Classic blue treasure chest
    ctx.save();
    ctx.translate(cw / 2, 286);
    ctx.fillStyle = '#2e9be8';
    ctx.strokeStyle = '#0d3e6e';
    ctx.lineWidth = 8;
    ctx.fillRect(-78, -22, 156, 94);
    ctx.strokeRect(-78, -22, 156, 94);
    ctx.beginPath();
    ctx.moveTo(-84, -22);
    ctx.quadraticCurveTo(0, -86, 84, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5ca48';
    ctx.fillRect(-16, -24, 32, 38);
    ctx.strokeRect(-16, -24, 32, 38);
    ctx.restore();
  } else if (sq.type === 'TAX') {
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    const lines = wrapText(ctx, sq.name.toLocaleUpperCase('tr-TR'), cw - 28);
    lines.forEach((ln, idx) => ctx.fillText(ln, cw / 2, 74 + idx * 38));

    // Gold diamond / coin emblem
    ctx.save();
    ctx.translate(cw / 2, 278);
    ctx.fillStyle = '#d9a441';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(64, 0);
    ctx.lineTo(0, 64);
    ctx.lineTo(-64, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111111';
    ctx.font = '900 54px Georgia, serif';
    ctx.fillText('₺', 0, 4);
    ctx.restore();

    if (sq.taxAmount) {
      ctx.fillStyle = '#9c1f1a';
      ctx.font = '800 33px "JetBrains Mono", monospace';
      ctx.fillText(`-${formatMoney(sq.taxAmount)}`, cw / 2, ch - 52);
    }
  }

  return applyTextureQuality(new THREE.CanvasTexture(canvas), anisotropy);
}

/** Draws rich corner square artwork for squares 0, 10, 20, 30. */
export function createCornerSquareTexture(
  id: number,
  anisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ddeee0';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  if (id === 0) {
    // BAŞLANGIÇ (GO)
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('GEÇİNCE 2.000 ₺ AL', 0, -96);
    ctx.fillStyle = '#e01b22';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 7;
    ctx.font = '900 72px "Plus Jakarta Sans", sans-serif';
    ctx.strokeText('BAŞLA', 0, -14);
    ctx.fillText('BAŞLA', 0, -14);
    ctx.restore();

    // Red GO arrow pointing left
    ctx.fillStyle = '#e01b22';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(78, 396);
    ctx.lineTo(176, 336);
    ctx.lineTo(176, 372);
    ctx.lineTo(430, 372);
    ctx.lineTo(430, 420);
    ctx.lineTo(176, 420);
    ctx.lineTo(176, 456);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 10) {
    // KODES (upper-right cell is the jail box, outer L is Just Visiting)
    ctx.fillStyle = '#e67e22';
    ctx.fillRect(172, 6, size - 178, 334);
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 10;
    ctx.strokeRect(172, 6, size - 178, 334);

    // Tilted cell bar window
    ctx.save();
    ctx.translate(340, 174);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(-94, -94, 188, 188);
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 10;
    ctx.strokeRect(-94, -94, 188, 188);
    for (let x = -56; x <= 56; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, -94);
      ctx.lineTo(x, 94);
      ctx.stroke();
    }
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(-84, -26, 168, 52);
    ctx.fillStyle = '#111111';
    ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('KODES', 0, 0);
    ctx.restore();

    ctx.fillStyle = '#111111';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SADECE ZİYARETÇİ', 265, 434);
    ctx.save();
    ctx.translate(88, 224);
    ctx.rotate(Math.PI / 2);
    ctx.fillText('ZİYARET', 0, 0);
    ctx.restore();
  } else if (id === 20) {
    // ÜCRETSİZ OTOPARK
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((3 * Math.PI) / 4);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#111111';
    ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ÜCRETSİZ', 0, -106);
    ctx.fillText('OTOPARK', 0, 124);

    // Classic red parked car icon
    ctx.fillStyle = '#d92626';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 8;
    ctx.fillRect(-82, -16, 164, 58);
    ctx.strokeRect(-82, -16, 164, 58);
    ctx.fillRect(-52, -56, 104, 42);
    ctx.strokeRect(-52, -56, 104, 42);
    ctx.fillStyle = '#e8f4fb';
    ctx.fillRect(-40, -48, 36, 26);
    ctx.fillRect(6, -48, 36, 26);
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(-48, 46, 22, 0, Math.PI * 2);
    ctx.arc(48, 46, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // KODESE GİR (30)
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((-3 * Math.PI) / 4);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#111111';
    ctx.font = '900 46px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KODESE', 0, -106);
    ctx.fillText('GİR!', 0, 124);

    // Classic officer badge / siren
    ctx.fillStyle = '#235699';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5ca48';
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(13, -14);
    ctx.lineTo(44, -14);
    ctx.lineTo(19, 8);
    ctx.lineTo(28, 38);
    ctx.lineTo(0, 20);
    ctx.lineTo(-28, 38);
    ctx.lineTo(-19, 8);
    ctx.lineTo(-44, -14);
    ctx.lineTo(-13, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  return applyTextureQuality(new THREE.CanvasTexture(canvas), anisotropy);
}

/** Center pale mint board surface with iconic diagonal red KARADENİZ MONOPOLY banner & dotted deck slots. */
export function createCenterBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Classic pale mint court
  ctx.fillStyle = '#cde6d0';
  ctx.fillRect(0, 0, size, size);

  // Subtle decorative compass lines & Black Sea coastal contour accent
  ctx.strokeStyle = 'rgba(20, 68, 42, 0.08)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, size - 48, size - 48);
  ctx.strokeRect(36, 36, size - 72, size - 72);

  // Top-left Kamu Fonu dotted slot
  ctx.save();
  ctx.translate(230, 230);
  ctx.rotate(-Math.PI / 4);
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 5;
  ctx.strokeRect(-142, -92, 284, 184);
  ctx.setLineDash([]);
  ctx.fillStyle = '#2d9be8';
  ctx.fillRect(-124, -74, 248, 148);
  ctx.strokeStyle = '#0d4b82';
  ctx.lineWidth = 5;
  ctx.strokeRect(-124, -74, 248, 148);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KAMU FONU', 0, 44);
  ctx.restore();

  // Bottom-right Şans dotted slot
  ctx.save();
  ctx.translate(size - 230, size - 230);
  ctx.rotate(-Math.PI / 4);
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 5;
  ctx.strokeRect(-142, -92, 284, 184);
  ctx.setLineDash([]);
  ctx.fillStyle = '#f4801f';
  ctx.fillRect(-124, -74, 248, 148);
  ctx.strokeStyle = '#8a4300';
  ctx.lineWidth = 5;
  ctx.strokeRect(-124, -74, 248, 148);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ŞANS', 0, 44);
  ctx.restore();

  // Center angled glossy red KARADENİZ MONOPOLY banner
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(-Math.PI / 4);

  ctx.fillStyle = '#111111';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('■  Karadeniz Emlak ve Ticaret Oyunu  ■', 0, -104);

  const bw = 640;
  const bh = 166;
  const grad = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
  grad.addColorStop(0, '#ff3535');
  grad.addColorStop(0.5, '#e2131b');
  grad.addColorStop(1, '#b80a10');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 10;
  ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);

  // Inner gold trim
  ctx.strokeStyle = 'rgba(255, 242, 160, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(-bw / 2 + 12, -bh / 2 + 12, bw - 24, bh - 24);

  ctx.fillStyle = '#fef200';
  ctx.font = '900 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('K A R A D E N İ Z', 0, -40);

  ctx.fillStyle = '#111111';
  ctx.font = '900 88px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('MONOPOLY', 5, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('MONOPOLY', 0, 17);
  ctx.restore();

  return applyTextureQuality(new THREE.CanvasTexture(canvas), anisotropy);
}

/** Procedural walnut hardwood frame texture. */
export function createWalnutWoodTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3f2618';
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.13) * 6;
    const shade = 48 + Math.sin((y + wave) * 0.09) * 18;
    ctx.fillStyle = `rgb(${Math.round(shade + 18)}, ${Math.round(shade * 0.68)}, ${Math.round(shade * 0.36)})`;
    ctx.fillRect(0, y, w, 2);
  }
  ctx.fillStyle = 'rgba(20, 8, 4, 0.14)';
  for (let i = 0; i < 65; i++) {
    const y = (i * 89) % h;
    ctx.fillRect(0, y, w, 1 + (i % 2));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return applyTextureQuality(tex, anisotropy);
}

/** Procedural emerald baize felt tabletop texture. */
export function createFeltTableTexture(anisotropy: number): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b402f';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 197 + Math.floor(i / 5) * 31) % s;
    const y = (i * 131 + Math.floor(i / 7) * 53) % s;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return applyTextureQuality(tex, anisotropy);
}

/** Crisp procedural die face texture for values 1..6. */
export function createDieFaceTexture(value: number, anisotropy: number): THREE.CanvasTexture {
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#faf5ea';
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = '#dfd5c0';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, s - 16, s - 16);

  const pips: Record<number, Array<[number, number]>> = {
    1: [[0.5, 0.5]],
    2: [
      [0.27, 0.27],
      [0.73, 0.73],
    ],
    3: [
      [0.27, 0.27],
      [0.5, 0.5],
      [0.73, 0.73],
    ],
    4: [
      [0.27, 0.27],
      [0.73, 0.27],
      [0.27, 0.73],
      [0.73, 0.73],
    ],
    5: [
      [0.27, 0.27],
      [0.73, 0.27],
      [0.5, 0.5],
      [0.27, 0.73],
      [0.73, 0.73],
    ],
    6: [
      [0.27, 0.23],
      [0.73, 0.23],
      [0.27, 0.5],
      [0.73, 0.5],
      [0.27, 0.77],
      [0.73, 0.77],
    ],
  };

  for (const [px, py] of pips[value] ?? pips[1]) {
    ctx.beginPath();
    ctx.arc(px * s, py * s, value === 1 ? 34 : 24, 0, Math.PI * 2);
    ctx.fillStyle = value === 1 ? '#c62828' : '#1b1d21';
    ctx.fill();
  }

  return applyTextureQuality(new THREE.CanvasTexture(canvas), anisotropy);
}

/** Card top texture for the 3D Şans / Kamu Fonu card stacks. */
export function createCardDeckTexture(
  deck: 'CHANCE' | 'COMMUNITY',
  anisotropy: number
): THREE.CanvasTexture {
  const cw = 320;
  const ch = 200;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = deck === 'CHANCE' ? '#f4801f' : '#2d9be8';
  ctx.fillRect(0, 0, cw, ch);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, cw - 20, ch - 20);
  ctx.strokeStyle = deck === 'CHANCE' ? '#7a3c00' : '#0b4475';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, cw - 4, ch - 4);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (deck === 'CHANCE') {
    ctx.font = '900 92px Georgia, serif';
    ctx.fillText('?', cw / 2, 82);
    ctx.font = '900 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ŞANS', cw / 2, 152);
  } else {
    ctx.font = '900 42px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KAMU FONU', cw / 2, 102);
  }

  return applyTextureQuality(new THREE.CanvasTexture(canvas), anisotropy);
}
