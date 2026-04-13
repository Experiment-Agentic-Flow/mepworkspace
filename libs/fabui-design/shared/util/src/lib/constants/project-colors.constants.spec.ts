import { PROJECT_COLOR_PALETTE, getColorName, getTextColor } from './project-colors.constants';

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

describe('getTextColor', () => {
  it('should return white for dark backgrounds', () => {
    expect(getTextColor('#000075')).toBe('#FFFFFF');
    expect(getTextColor('#800000')).toBe('#FFFFFF');
    expect(getTextColor('#4363D8')).toBe('#FFFFFF');
  });

  it('should return dark for light backgrounds', () => {
    expect(getTextColor('#FFE119')).toBe('#1A1A1A');
    expect(getTextColor('#FABED4')).toBe('#1A1A1A');
    expect(getTextColor('#AAFFC3')).toBe('#1A1A1A');
  });

  it('should return dark color for null, undefined, or short hex', () => {
    expect(getTextColor(null)).toBe('#1A1A1A');
    expect(getTextColor(undefined)).toBe('#1A1A1A');
    expect(getTextColor('')).toBe('#1A1A1A');
    expect(getTextColor('#FFF')).toBe('#1A1A1A');
  });

  it('should return a valid text color for every palette color', () => {
    PROJECT_COLOR_PALETTE.forEach((color) => {
      const textColor = getTextColor(color);
      expect(['#FFFFFF', '#1A1A1A']).toContain(textColor);
    });
  });

  it('should achieve at least WCAG AA 4.5:1 contrast for every palette color', () => {
    function sRGB(c: number): number {
      c /= 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }
    function lum(hex: string): number {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return 0.2126 * sRGB(r) + 0.7152 * sRGB(g) + 0.0722 * sRGB(b);
    }
    function contrast(L1: number, L2: number): number {
      if (L1 < L2) [L1, L2] = [L2, L1];
      return (L1 + 0.05) / (L2 + 0.05);
    }

    PROJECT_COLOR_PALETTE.forEach((bg) => {
      const text = getTextColor(bg);
      const cr = contrast(lum(bg), lum(text));
      expect(cr).toBeGreaterThanOrEqual(4.5);
    });
  });
});
