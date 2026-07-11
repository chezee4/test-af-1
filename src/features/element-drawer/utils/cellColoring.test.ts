import { mixColors } from 'utils/mixColors';
import { computeBounds, computeCellBackgrounds } from './cellColoring';
import { parseElements } from './parseElements';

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
    const { elements } = parseElements('1;1;A;SELECT;x,y\n3;3;B;SELECT;x,y\n2;1;C;TEXT_INPUT;hint');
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
