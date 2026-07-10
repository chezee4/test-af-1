import { applyMove, parseElements } from './parser';

describe('parseElements', () => {
  it('parses valid SELECT and TEXT_INPUT lines', () => {
    const { elements, errors } = parseElements(
      '1;2;Country;SELECT;USA,Canada,UK\n3;-1;First Name;TEXT_INPUT;Enter first name'
    );
    expect(errors).toHaveLength(0);
    expect(elements).toHaveLength(2);
    expect(elements[0]).toMatchObject({
      lineIndex: 0,
      row: 1,
      col: 2,
      label: 'Country',
      type: 'SELECT',
      options: ['USA', 'Canada', 'UK'],
    });
    expect(elements[1]).toMatchObject({
      lineIndex: 1,
      row: 3,
      col: -1,
      type: 'TEXT_INPUT',
      placeholder: 'Enter first name',
    });
  });

  it('keeps semicolons inside the options field', () => {
    const { elements, errors } = parseElements('1;1;Note;TEXT_INPUT;e.g. a;b;c');
    expect(errors).toHaveLength(0);
    expect(elements[0].placeholder).toBe('e.g. a;b;c');
  });

  it('ignores blank lines without reporting errors', () => {
    const { elements, errors } = parseElements('\n1;1;Name;TEXT_INPUT;hint\n   \n');
    expect(elements).toHaveLength(1);
    expect(errors).toHaveLength(0);
  });

  it.each([
    ['1;1;Name;TEXT_INPUT', 'expected 5 fields'],
    ['x;1;Name;TEXT_INPUT;hint', 'not an integer'],
    ['1;1.5;Name;TEXT_INPUT;hint', 'not an integer'],
    ['1;1;;TEXT_INPUT;hint', 'must not be empty'],
    ['1;1;Name;CHECKBOX;hint', 'invalid'],
    ['1;1;Name;SELECT; , ,', 'at least one'],
  ])('rejects invalid line %j', (line, messagePart) => {
    const { elements, errors } = parseElements(line);
    expect(elements).toHaveLength(0);
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toContain(messagePart);
  });

  it('reports duplicate coordinates and keeps the first element', () => {
    const { elements, errors } = parseElements(
      '1;1;A;TEXT_INPUT;a\n1;1;B;TEXT_INPUT;b'
    );
    expect(elements).toHaveLength(1);
    expect(elements[0].label).toBe('A');
    expect(errors[0].message).toContain('already occupied by line 1');
  });
});

describe('applyMove', () => {
  const text = '1;1;First Name;TEXT_INPUT;Enter first name\n2;3;Role;SELECT;Admin,User,Guest';

  it('moves an element to an empty cell, rewriting only its coordinates', () => {
    expect(applyMove(text, 0, 5, -2)).toBe(
      '5;-2;First Name;TEXT_INPUT;Enter first name\n2;3;Role;SELECT;Admin,User,Guest'
    );
  });

  it('swaps two elements when the target cell is occupied', () => {
    expect(applyMove(text, 0, 2, 3)).toBe(
      '2;3;First Name;TEXT_INPUT;Enter first name\n1;1;Role;SELECT;Admin,User,Guest'
    );
  });

  it('is a no-op when dropping onto its own cell', () => {
    expect(applyMove(text, 0, 1, 1)).toBe(text);
  });

  it('is a no-op for an unknown source line', () => {
    expect(applyMove(text, 42, 1, 2)).toBe(text);
  });

  it('preserves untouched fields verbatim (including inner semicolons)', () => {
    const tricky = '1;1;Note;TEXT_INPUT;keep; this ;intact';
    expect(applyMove(tricky, 0, 9, 9)).toBe('9;9;Note;TEXT_INPUT;keep; this ;intact');
  });
});
