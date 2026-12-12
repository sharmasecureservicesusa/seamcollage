export interface TileGeometry {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  row: number;
  col: number;
}

export interface SeamMeasurement {
  type: "horizontal" | "vertical";
  overlapPx: number;
  smallerDimension: number;
  percentage: number;
  valid: boolean;
}

export interface LayoutPlan {
  canvasWidth: number;
  canvasHeight: number;
  tiles: TileGeometry[];
  seams: SeamMeasurement[];
  valid: boolean;
}

export function validateSeam(overlapPx: number, smallerDim: number): boolean {
  // 5 * smaller < 100 * overlap < 15 * smaller
  return 5 * smallerDim < 100 * overlapPx && 100 * overlapPx < 15 * smallerDim;
}

export function solveSeamCollageLayout(
  imageCount: number,
  canvasWidth: number,
  canvasHeight: number
): LayoutPlan {
  if (imageCount <= 0) {
    return { canvasWidth, canvasHeight, tiles: [], seams: [], valid: false };
  }

  if (imageCount === 1) {
    return {
      canvasWidth,
      canvasHeight,
      tiles: [{ index: 0, x: 0, y: 0, width: canvasWidth, height: canvasHeight, row: 0, col: 0 }],
      seams: [],
      valid: true,
    };
  }

  // Determine row distribution (e.g. 2 rows for 2, 3, 4 images; 3 rows for 5, 6 images)
  const rowCount = imageCount >= 5 ? 3 : imageCount >= 2 ? 2 : 1;
  const itemsPerRow = Math.ceil(imageCount / rowCount);

  const targetOverlapX = Math.round(canvasWidth / itemsPerRow * 0.10);
  const targetOverlapY = Math.round(canvasHeight / rowCount * 0.10);

  const tiles: TileGeometry[] = [];
  const seams: SeamMeasurement[] = [];

  let tileIdx = 0;
  const rowHeights = [];
  const baseRowHeight = Math.round((canvasHeight + (rowCount - 1) * targetOverlapY) / rowCount);

  for (let r = 0; r < rowCount; r++) {
    rowHeights.push(baseRowHeight);
  }

  let currentY = 0;

  for (let r = 0; r < rowCount; r++) {
    const remainingItems = imageCount - tileIdx;
    const remainingRows = rowCount - r;
    const countInThisRow = Math.min(remainingItems, Math.ceil(remainingItems / remainingRows));

    const rowH = rowHeights[r];
    const baseTileWidth = Math.round((canvasWidth + (countInThisRow - 1) * targetOverlapX) / countInThisRow);

    let currentX = 0;

    for (let c = 0; c < countInThisRow; c++) {
      const tileWidth = baseTileWidth;

      tiles.push({
        index: tileIdx++,
        x: currentX,
        y: currentY,
        width: tileWidth,
        height: rowH,
        row: r,
        col: c,
      });

      if (c < countInThisRow - 1) {
        const smaller = Math.min(tileWidth, baseTileWidth);
        seams.push({
          type: "horizontal",
          overlapPx: targetOverlapX,
          smallerDimension: smaller,
          percentage: (targetOverlapX / smaller) * 100,
          valid: validateSeam(targetOverlapX, smaller),
        });
        currentX += tileWidth - targetOverlapX;
      }
    }

    if (r < rowCount - 1) {
      const smallerH = Math.min(rowH, rowHeights[r + 1]);
      seams.push({
        type: "vertical",
        overlapPx: targetOverlapY,
        smallerDimension: smallerH,
        percentage: (targetOverlapY / smallerH) * 100,
        valid: validateSeam(targetOverlapY, smallerH),
      });
      currentY += rowH - targetOverlapY;
    }
  }

  const allSeamsValid = seams.every(s => s.valid);

  return {
    canvasWidth,
    canvasHeight,
    tiles,
    seams,
    valid: allSeamsValid,
  };
}
