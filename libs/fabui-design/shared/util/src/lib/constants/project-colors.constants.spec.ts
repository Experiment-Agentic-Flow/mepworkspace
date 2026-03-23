import { PROJECT_COLOR_PALETTE, getColorName } from './project-colors.constants';

describe('PROJECT_COLOR_PALETTE', () => {
  it('should contain 20 colors', () => {
    expect(PROJECT_COLOR_PALETTE.length).toBe(20);
  });

  it('should contain valid hex color strings', () => {
    PROJECT_COLOR_PALETTE.forEach((color) => {
      expect(color).toMatch(/^#[0-9A-F]{6}$/i);
    });
  });
});

describe('getColorName', () => {
  it('should return the human-readable name for a known color (lowercase)', () => {
    expect(getColorName('#e6194b')).toBe('Crimson');
  });

  it('should return the human-readable name for a known color (uppercase)', () => {
    expect(getColorName('#E6194B')).toBe('Crimson');
  });

  it('should return the hex string for an unknown color', () => {
    expect(getColorName('#123456')).toBe('#123456');
  });

  it('should map all palette colors to a name', () => {
    PROJECT_COLOR_PALETTE.forEach((color) => {
      const name = getColorName(color);
      expect(typeof name).toBe('string');
      expect(name.length).toBeGreaterThan(0);
    });
  });
});
