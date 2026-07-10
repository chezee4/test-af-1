import {
  computeBounds,
  computeCellBackgrounds,
  contrastRatio,
  mixColors,
  readableTextColor,
  relativeLuminance,
} from './coloring';
import { parseElements } from './parser';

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
    const backgrounds = ['#FF0000', '#0000FF', '#BC00BC', '#777777', '#FFFF00', '#123456'];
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

describe('mixColors', () => {
  it('returns a single color unchanged', () => {
    expect(mixColors(['#ff0000'])).toBe('#FF0000');
  });

  it('mixes in sRGB space like CSS color-mix (red + blue -> #800080)', () => {
    expect(mixColors(['#FF0000', '#0000FF'])).toBe('#800080');
  });

  it('weights the mix by the number of contributions', () => {
    const balanced = mixColors(['#FF0000', '#0000FF']);
    const redHeavy = mixColors(['#FF0000', '#FF0000', '#0000FF']);
    expect(redHeavy).not.toBe(balanced);
    const redChannel = parseInt(redHeavy.slice(1, 3), 16);
    const blueChannel = parseInt(redHeavy.slice(5, 7), 16);
    expect(redChannel).toBeGreaterThan(blueChannel);
  });

  it('same-color contributions stay that color', () => {
    expect(mixColors(['#FF0000', '#FF0000', '#FF0000'])).toBe('#FF0000');
  });
});

describe('computeCellBackgrounds', () => {
  const selectColor = '#FF0000';
  const textColor = '#0000FF';

  it('colors the 4 diagonal neighbours of a SELECT cell', () => {
    const { elements } = parseElements('2;2;Role;SELECT;A,B');
    const backgrounds = computeCellBackgrounds(elements, selectColor, textColor);
    expect(backgrounds.get('1:1')).toBe('#FF0000');
    expect(backgrounds.get('1:3')).toBe('#FF0000');
    expect(backgrounds.get('3:1')).toBe('#FF0000');
    expect(backgrounds.get('3:3')).toBe('#FF0000');
    expect(backgrounds.size).toBe(4);
    expect(backgrounds.has('1:2')).toBe(false);
  });

  it('colors the 4 orthogonal neighbours of a TEXT_INPUT cell', () => {
    const { elements } = parseElements('2;2;Name;TEXT_INPUT;hint');
    const backgrounds = computeCellBackgrounds(elements, selectColor, textColor);
    expect(backgrounds.get('1:2')).toBe('#0000FF');
    expect(backgrounds.get('3:2')).toBe('#0000FF');
    expect(backgrounds.get('2:1')).toBe('#0000FF');
    expect(backgrounds.get('2:3')).toBe('#0000FF');
    expect(backgrounds.size).toBe(4);
  });

  it('mixes both colors when a cell is influenced by both element types', () => {
    // SELECT at (1,1) -> diagonal (2,2); TEXT_INPUT at (2,1) -> orthogonal (2,2).
    const { elements } = parseElements('1;1;Role;SELECT;A,B\n2;1;Name;TEXT_INPUT;hint');
    const backgrounds = computeCellBackgrounds(elements, selectColor, textColor);
    expect(backgrounds.get('2:2')).toBe('#800080');
  });

  it('weights the cell color when influence counts differ', () => {
    // (2,2) is diagonal to SELECTs at (1,1) and (3,3), orthogonal to TEXT_INPUT at (2,1).
    const { elements } = parseElements(
      '1;1;A;SELECT;x,y\n3;3;B;SELECT;x,y\n2;1;C;TEXT_INPUT;hint'
    );
    const backgrounds = computeCellBackgrounds(elements, selectColor, textColor);
    expect(backgrounds.get('2:2')).toBe(mixColors(['#FF0000', '#FF0000', '#0000FF']));
    expect(backgrounds.get('2:2')).not.toBe(mixColors(['#FF0000', '#0000FF']));
  });

  it('colors cells that hold elements by the same rules', () => {
    // TEXT_INPUT at (1,1) paints its right neighbour (1,2) even though
    // that cell contains the SELECT element.
    const { elements } = parseElements('1;1;Name;TEXT_INPUT;hint\n1;2;Role;SELECT;A,B');
    const backgrounds = computeCellBackgrounds(elements, selectColor, textColor);
    expect(backgrounds.get('1:2')).toBe('#0000FF');
  });
});

describe('computeBounds', () => {
  it('returns null when there are no elements', () => {
    expect(computeBounds([], 1)).toBeNull();
  });

  it('wraps all elements (negative coordinates included) plus padding', () => {
    const { elements } = parseElements('-2;4;A;TEXT_INPUT;a\n3;-1;B;TEXT_INPUT;b');
    expect(computeBounds(elements, 1)).toEqual({
      minRow: -3,
      maxRow: 4,
      minCol: -2,
      maxCol: 5,
    });
  });
});
