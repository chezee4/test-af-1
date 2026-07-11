import { hexToRgb, rgbToHex } from './hexRgb';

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
