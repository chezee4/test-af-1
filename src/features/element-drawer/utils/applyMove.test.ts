import { applyMove } from './applyMove';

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
