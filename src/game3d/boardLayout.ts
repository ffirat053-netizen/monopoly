// Exact 3D spatial layout math for the 40-square Karadeniz Monopoly board.
// All squares sit on y = BOARD_TOP_Y (0) with local -Z facing the board center (color band side).

export const CORNER_SIZE = 1.65;
export const TILE_WIDTH = 1.0;
export const TILE_DEPTH = CORNER_SIZE;
export const BOARD_SPAN = CORNER_SIZE * 2 + TILE_WIDTH * 9; // 12.30
export const BOARD_HALF = BOARD_SPAN / 2; // 6.15
export const CENTER_SPAN = TILE_WIDTH * 9; // 9.00
export const BOARD_TOP_Y = 0;
export const COLOR_BAND_DEPTH = 0.36;

export type BoardSide = 'bottom' | 'left' | 'top' | 'right' | 'corner';

export interface SquareTransform {
  id: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  rotY: number;
  side: BoardSide;
  /** Outward unit normal in world XZ (away from board center) */
  outX: number;
  outZ: number;
}

export function getSquareTransform(id: number): SquareTransform {
  const edgeOffset = BOARD_HALF - CORNER_SIZE / 2;

  if (id === 0) {
    return {
      id,
      x: edgeOffset,
      z: edgeOffset,
      width: CORNER_SIZE,
      depth: CORNER_SIZE,
      rotY: 0,
      side: 'corner',
      outX: Math.SQRT1_2,
      outZ: Math.SQRT1_2,
    };
  }
  if (id > 0 && id < 10) {
    // Bottom edge: 1..9 run right-to-left
    const x = 4.5 - id; // id=1 -> 4.0? Wait: col center of slot k from right = 4 - (id - 1) = 5 - id
    void x;
    const realX = 5 - id;
    return {
      id,
      x: realX,
      z: edgeOffset,
      width: TILE_WIDTH,
      depth: TILE_DEPTH,
      rotY: 0,
      side: 'bottom',
      outX: 0,
      outZ: 1,
    };
  }
  if (id === 10) {
    return {
      id,
      x: -edgeOffset,
      z: edgeOffset,
      width: CORNER_SIZE,
      depth: CORNER_SIZE,
      rotY: 0,
      side: 'corner',
      outX: -Math.SQRT1_2,
      outZ: Math.SQRT1_2,
    };
  }
  if (id > 10 && id < 20) {
    // Left edge: 11..19 run bottom-to-top
    const idx = id - 10; // 1..9
    return {
      id,
      x: -edgeOffset,
      z: 5 - idx,
      width: TILE_WIDTH,
      depth: TILE_DEPTH,
      rotY: -Math.PI / 2,
      side: 'left',
      outX: -1,
      outZ: 0,
    };
  }
  if (id === 20) {
    return {
      id,
      x: -edgeOffset,
      z: -edgeOffset,
      width: CORNER_SIZE,
      depth: CORNER_SIZE,
      rotY: 0,
      side: 'corner',
      outX: -Math.SQRT1_2,
      outZ: -Math.SQRT1_2,
    };
  }
  if (id > 20 && id < 30) {
    // Top edge: 21..29 run left-to-right
    const idx = id - 20; // 1..9
    return {
      id,
      x: idx - 5,
      z: -edgeOffset,
      width: TILE_WIDTH,
      depth: TILE_DEPTH,
      rotY: Math.PI,
      side: 'top',
      outX: 0,
      outZ: -1,
    };
  }
  if (id === 30) {
    return {
      id,
      x: edgeOffset,
      z: -edgeOffset,
      width: CORNER_SIZE,
      depth: CORNER_SIZE,
      rotY: 0,
      side: 'corner',
      outX: Math.SQRT1_2,
      outZ: -Math.SQRT1_2,
    };
  }
  // Right edge: 31..39 run top-to-bottom
  const idx = id - 30; // 1..9
  return {
    id,
    x: edgeOffset,
    z: idx - 5,
    width: TILE_WIDTH,
    depth: TILE_DEPTH,
    rotY: Math.PI / 2,
    side: 'right',
    outX: 1,
    outZ: 0,
  };
}

/** Transforms a local offset on a square into world XZ coordinates. */
export function localToWorldXZ(
  tf: SquareTransform,
  localX: number,
  localZ: number
): { x: number; z: number } {
  const c = Math.cos(tf.rotY);
  const s = Math.sin(tf.rotY);
  return {
    x: tf.x + localX * c + localZ * s,
    z: tf.z - localX * s + localZ * c,
  };
}

/** Returns world XZ coordinates + rotation for house/hotel buildings on a property square. */
export function getBuildingSlotWorld(
  squareId: number,
  count: number,
  slotIndex: number
): { x: number; z: number; rotY: number } {
  const tf = getSquareTransform(squareId);
  const bandCenterZ = -tf.depth / 2 + COLOR_BAND_DEPTH / 2;
  if (count >= 5) {
    const p = localToWorldXZ(tf, 0, bandCenterZ + 0.02);
    return { x: p.x, z: p.z, rotY: tf.rotY };
  }
  const spacing = count === 4 ? 0.22 : 0.24;
  const localX = (slotIndex - (count - 1) / 2) * spacing;
  const p = localToWorldXZ(tf, localX, bandCenterZ);
  return { x: p.x, z: p.z, rotY: tf.rotY };
}

/** Returns world XZ coordinates for a player pawn on a square, cleanly avoiding buildings and overlaps. */
export function getPawnSlotWorld(
  squareId: number,
  slotIndex: number,
  totalOnSquare: number,
  inJail: boolean
): { x: number; z: number; facingRotY: number } {
  const tf = getSquareTransform(squareId);

  if (squareId === 10) {
    if (inJail) {
      // Inside KODES barred cell (upper-right quadrant of bottom-left corner)
      const offsets = [
        [0.14, -0.34],
        [0.44, -0.34],
        [0.14, -0.06],
        [0.44, -0.06],
      ];
      const [ox, oz] = offsets[slotIndex % offsets.length];
      return { x: tf.x + ox, z: tf.z + oz, facingRotY: Math.PI / 4 };
    }
    // Just Visiting L-walkway (outer-bottom and outer-left edges of corner 10)
    const visitingOffsets = [
      [-0.48, 0.48],
      [-0.12, 0.50],
      [0.24, 0.50],
      [-0.50, 0.12],
    ];
    const [ox, oz] = visitingOffsets[slotIndex % visitingOffsets.length];
    return { x: tf.x + ox, z: tf.z + oz, facingRotY: Math.PI / 4 };
  }

  if (tf.side === 'corner') {
    const cornerOffsets =
      totalOnSquare === 1
        ? [[0, 0]]
        : [
            [-0.28, -0.22],
            [0.28, -0.22],
            [-0.28, 0.26],
            [0.28, 0.26],
          ];
    const [ox, oz] = cornerOffsets[slotIndex % cornerOffsets.length];
    return { x: tf.x + ox, z: tf.z + oz, facingRotY: 0 };
  }

  // Non-corner square: sit cleanly on the cream/mint card area away from color band (local Z > 0)
  const localOffsets =
    totalOnSquare === 1
      ? [[0, 0.24]]
      : totalOnSquare === 2
      ? [
          [-0.22, 0.24],
          [0.22, 0.24],
        ]
      : totalOnSquare === 3
      ? [
          [-0.25, 0.14],
          [0.25, 0.14],
          [0, 0.46],
        ]
      : [
          [-0.25, 0.10],
          [0.25, 0.10],
          [-0.25, 0.48],
          [0.25, 0.48],
        ];
  const [lx, lz] = localOffsets[slotIndex % localOffsets.length];
  const w = localToWorldXZ(tf, lx, lz);
  return { x: w.x, z: w.z, facingRotY: tf.rotY };
}
