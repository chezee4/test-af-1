import { mixColors } from 'utils/mixColors';
import { GridBounds, GridElement } from '../types';
import { cellKey } from './cellKey';

const DIAGONAL_OFFSETS: ReadonlyArray<ReadonlyArray<number>> = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const ORTHOGONAL_OFFSETS: ReadonlyArray<ReadonlyArray<number>> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export const computeCellBackgrounds = (
  elements: GridElement[],
  selectColor: string,
  textInputColor: string
): Map<string, string> => {
  const influences = new Map<string, string[]>();

  elements.forEach((element) => {
    const isSelect = element.type === 'SELECT';
    const offsets = isSelect ? DIAGONAL_OFFSETS : ORTHOGONAL_OFFSETS;
    offsets.forEach((offset) => {
      const key = cellKey(element.row + offset[0], element.col + offset[1]);
      const colors = influences.get(key) || [];
      colors.push(isSelect ? selectColor : textInputColor);
      influences.set(key, colors);
    });
  });

  const backgrounds = new Map<string, string>();
  influences.forEach((colors, key) => {
    backgrounds.set(key, mixColors(colors));
  });
  return backgrounds;
};

export const computeBounds = (elements: GridElement[], padding: number): GridBounds | null => {
  if (elements.length === 0) {
    return null;
  }
  let minRow = elements[0].row;
  let maxRow = elements[0].row;
  let minCol = elements[0].col;
  let maxCol = elements[0].col;
  elements.forEach((element) => {
    minRow = Math.min(minRow, element.row);
    maxRow = Math.max(maxRow, element.row);
    minCol = Math.min(minCol, element.col);
    maxCol = Math.max(maxCol, element.col);
  });
  return {
    minRow: minRow - padding,
    maxRow: maxRow + padding,
    minCol: minCol - padding,
    maxCol: maxCol + padding,
  };
};
