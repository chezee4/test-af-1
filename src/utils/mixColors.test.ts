import { mixColors } from './mixColors';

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
