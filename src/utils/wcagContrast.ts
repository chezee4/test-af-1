import { hexToRgb } from './hexRgb';

// sRGB -> linear-light, per https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
const srgbToLinear = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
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
