import { MeasurementSystem } from './measurement-system';
import { formatWeight } from './weight-format';

describe('formatWeight', () => {
  describe('null and undefined handling', () => {
    it('should return dash when value is undefined', () => {
      expect(formatWeight(undefined, MeasurementSystem.Metric)).toBe('-');
    });

    it('should return dash when value is null', () => {
      expect(formatWeight(null, MeasurementSystem.Metric)).toBe('-');
    });
  });

  describe('metric formatting', () => {
    it('should display 0 kg for zero value', () => {
      expect(formatWeight(0, MeasurementSystem.Metric)).toBe('0.00 kg');
    });

    it('should display value in kg with 2 decimal places', () => {
      expect(formatWeight(1, MeasurementSystem.Metric)).toBe('1.00 kg');
    });

    it('should display value in kg with 2 decimal places when fractional', () => {
      expect(formatWeight(1.5, MeasurementSystem.Metric)).toBe('1.50 kg');
    });

    it('should display value in kg rounded to 2 decimal places', () => {
      expect(formatWeight(1.456, MeasurementSystem.Metric)).toBe('1.46 kg');
    });
  });

  describe('imperial formatting', () => {
    it('should display 0 lb for zero value', () => {
      expect(formatWeight(0, MeasurementSystem.Imperial)).toBe('0.00 lb');
    });

    it('should convert 1 kg to lb with 2 decimal places', () => {
      expect(formatWeight(1, MeasurementSystem.Imperial)).toBe('2.20 lb');
    });

    it('should convert 1.5 kg to lb with 2 decimal places', () => {
      expect(formatWeight(1.5, MeasurementSystem.Imperial)).toBe('3.31 lb');
    });

    it('should convert 10 kg to lb with 2 decimal places', () => {
      expect(formatWeight(10, MeasurementSystem.Imperial)).toBe('22.05 lb');
    });
  });

  describe('locale detection via navigator.language', () => {
    it('should use Imperial when navigator.language is en-US', () => {
      Object.defineProperty(navigator, 'language', { value: 'en-US', configurable: true });
      expect(formatWeight(1)).toBe('2.20 lb');
    });

    it('should use Metric when navigator.language is not en-US', () => {
      Object.defineProperty(navigator, 'language', { value: 'de-DE', configurable: true });
      expect(formatWeight(1)).toBe('1.00 kg');
    });
  });
});
