import { contrastRatio, readableTextColor, relativeLuminance } from './wcagContrast';

describe('WCAG 2.1 math', () => {
  it('computes reference luminances', () => {
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 5);
    expect(relativeLuminance('#FF0000')).toBeCloseTo(0.2126, 4);
  });

  it('computes the black/white contrast ratio of 21:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('always picks a foreground with contrast >= 4.5:1', () => {
    const backgrounds = ['#FF0000', '#0000FF', '#800080', '#777777', '#FFFF00', '#123456'];
    backgrounds.forEach((background) => {
      const foreground = readableTextColor(background);
      expect(contrastRatio(background, foreground)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it('picks black on light and white on dark backgrounds', () => {
    expect(readableTextColor('#FFFF00')).toBe('#000000');
    expect(readableTextColor('#0000FF')).toBe('#FFFFFF');
  });

  // #006EFF (L≈0.1837): black = 4.67:1 (passes), white = 4.49:1 (fails).
  // A YIQ-threshold heuristic picks white here and violates the 4.5:1 requirement.
  it('handles near-threshold backgrounds where only one option passes 4.5:1', () => {
    expect(readableTextColor('#006EFF')).toBe('#000000');
    expect(contrastRatio('#006EFF', '#000000')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#006EFF', '#FFFFFF')).toBeLessThan(4.5);
  });

  it('guarantees >= 4.5:1 across a dense sweep of the sRGB space', () => {
    const toHex = (v: number) => {
      const hex = v.toString(16);
      return hex.length === 1 ? `0${hex}` : hex;
    };
    for (let r = 0; r <= 255; r += 15) {
      for (let g = 0; g <= 255; g += 15) {
        for (let b = 0; b <= 255; b += 15) {
          const background = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
          const ratio = contrastRatio(background, readableTextColor(background));
          if (ratio < 4.5) {
            throw new Error(`contrast ${ratio.toFixed(3)} for ${background}`);
          }
        }
      }
    }
  });
});
