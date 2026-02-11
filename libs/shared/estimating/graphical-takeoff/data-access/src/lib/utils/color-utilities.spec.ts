import { ColorUtilities } from './color-utilities';

describe('ColorUtilities', () => {
  describe('convertHexToRGBA', () => {
    it('should convert hex color with # prefix to rgba format', () => {
      const result = ColorUtilities.convertHexToRGBA('#FF5733', 0.5);
      expect(result).toBe('rgba(255, 87, 51, 0.5)');
    });

    it('should convert hex color without # prefix to rgba format', () => {
      const result = ColorUtilities.convertHexToRGBA('FF5733', 0.5);
      expect(result).toBe('rgba(255, 87, 51, 0.5)');
    });

    it('should handle full opacity (1.0)', () => {
      const result = ColorUtilities.convertHexToRGBA('#00FF00', 1.0);
      expect(result).toBe('rgba(0, 255, 0, 1)');
    });

    it('should handle zero opacity (0.0)', () => {
      const result = ColorUtilities.convertHexToRGBA('#0000FF', 0);
      expect(result).toBe('rgba(0, 0, 255, 0)');
    });

    it('should handle black color (#000000)', () => {
      const result = ColorUtilities.convertHexToRGBA('#000000', 0.75);
      expect(result).toBe('rgba(0, 0, 0, 0.75)');
    });

    it('should handle white color (#FFFFFF)', () => {
      const result = ColorUtilities.convertHexToRGBA('#FFFFFF', 0.25);
      expect(result).toBe('rgba(255, 255, 255, 0.25)');
    });

    it('should return the original value if hex string is longer than 7 characters', () => {
      const rgba = 'rgba(255, 87, 51, 0.5)';
      const result = ColorUtilities.convertHexToRGBA(rgba, 0.5);
      expect(result).toBe(rgba);
    });

    it('should return the original value for already converted rgba strings', () => {
      const rgba = 'rgba(100, 150, 200, 0.8)';
      const result = ColorUtilities.convertHexToRGBA(rgba, 0.3);
      expect(result).toBe(rgba);
    });

    it('should handle various opacity values', () => {
      const hex = '#AABBCC';

      expect(ColorUtilities.convertHexToRGBA(hex, 0.1)).toBe('rgba(170, 187, 204, 0.1)');
      expect(ColorUtilities.convertHexToRGBA(hex, 0.33)).toBe('rgba(170, 187, 204, 0.33)');
      expect(ColorUtilities.convertHexToRGBA(hex, 0.67)).toBe('rgba(170, 187, 204, 0.67)');
      expect(ColorUtilities.convertHexToRGBA(hex, 0.99)).toBe('rgba(170, 187, 204, 0.99)');
    });

    it('should handle lowercase hex values', () => {
      const result = ColorUtilities.convertHexToRGBA('#abc123', 0.5);
      expect(result).toBe('rgba(171, 193, 35, 0.5)');
    });

    it('should handle uppercase hex values', () => {
      const result = ColorUtilities.convertHexToRGBA('#ABC123', 0.5);
      expect(result).toBe('rgba(171, 193, 35, 0.5)');
    });

    it('should handle mixed case hex values', () => {
      const result = ColorUtilities.convertHexToRGBA('#AbC123', 0.5);
      expect(result).toBe('rgba(171, 193, 35, 0.5)');
    });
  });
});
