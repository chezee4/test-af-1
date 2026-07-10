import { GridBounds, GridElement } from './types';
import { cellKey } from './parser';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

// SELECT affects diagonal neighbours, TEXT_INPUT affects orthogonal ones.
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

const clampChannel = (value: number): number => Math.max(0, Math.min(255, Math.round(value)));

export const hexToRgb = (hex: string): Rgb => {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((char) => char + char)
          .join('')
      : normalized;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

const channelToHex = (value: number): string => {
  const hex = clampChannel(value).toString(16);
  return hex.length === 1 ? `0${hex}` : hex;
};

export const rgbToHex = (rgb: Rgb): string =>
  `#${channelToHex(rgb.r)}${channelToHex(rgb.g)}${channelToHex(rgb.b)}`.toUpperCase();

// sRGB -> linear-light, per https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
const srgbToLinear = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

/** Average in sRGB space, matching CSS color-mix(in srgb, …): red + blue = #800080. */
export const mixColors = (hexColors: string[]): string => {
  if (hexColors.length === 1) {
    return hexColors[0].toUpperCase();
  }
  let r = 0;
  let g = 0;
  let b = 0;
  hexColors.forEach((hex) => {
    const rgb = hexToRgb(hex);
    r += rgb.r;
    g += rgb.g;
    b += rgb.b;
  });
  const count = hexColors.length;
  return rgbToHex({ r: r / count, g: g / count, b: b / count });
};

export const relativeLuminance = (hex: string): number => {
  const rgb = hexToRgb(hex);
  return 0.2126 * srgbToLinear(rgb.r) + 0.7152 * srgbToLinear(rgb.g) + 0.0722 * srgbToLinear(rgb.b);
};

export const contrastRatio = (hexA: string, hexB: string): number => {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
};

/** The better of black/white is always >= 4.58:1, satisfying WCAG 2.1 AA (4.5:1). */
export const readableTextColor = (backgroundHex: string): string =>
  contrastRatio(backgroundHex, '#FFFFFF') >= contrastRatio(backgroundHex, '#000000')
    ? '#FFFFFF'
    : '#000000';

// Every influencing element contributes its color once, so the blend is
// weighted by influence counts: 2×SELECT + 1×TEXT_INPUT = 2/3 : 1/3 mix.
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

/** Bounding box of all elements plus `padding` empty rows/columns on every side. */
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
