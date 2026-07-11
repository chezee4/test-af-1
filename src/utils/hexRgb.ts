export interface Rgb {
  r: number;
  g: number;
  b: number;
}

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
