import { formatLength } from './length-format';
import { MeasurementSystem, getMeasurementSystem } from './measurement-system';

describe('getMeasurementSystem', () => {
  it('should return Imperial when locale is en-US', () => {
    expect(getMeasurementSystem('en-US')).toBe(MeasurementSystem.Imperial);
  });

  it('should return Metric when locale is de-DE', () => {
    expect(getMeasurementSystem('de-DE')).toBe(MeasurementSystem.Metric);
  });

  it('should return Metric when locale is fr-FR', () => {
    expect(getMeasurementSystem('fr-FR')).toBe(MeasurementSystem.Metric);
  });

  it('should return Metric when locale is en-GB', () => {
    expect(getMeasurementSystem('en-GB')).toBe(MeasurementSystem.Metric);
  });

  it('should use navigator.language when no locale is passed', () => {
    Object.defineProperty(navigator, 'language', { value: 'en-US', configurable: true });
    expect(getMeasurementSystem()).toBe(MeasurementSystem.Imperial);

    Object.defineProperty(navigator, 'language', { value: 'fr-FR', configurable: true });
    expect(getMeasurementSystem()).toBe(MeasurementSystem.Metric);
  });
});

describe('formatLength', () => {
  describe('null and undefined handling', () => {
    it('should return dash when value is undefined', () => {
      expect(formatLength(undefined, MeasurementSystem.Metric)).toBe('-');
    });

    it('should return dash when value is null', () => {
      expect(formatLength(null, MeasurementSystem.Metric)).toBe('-');
    });
  });

  describe('metric formatting', () => {
    it('should display 0 mm for zero value', () => {
      expect(formatLength(0, MeasurementSystem.Metric)).toBe('0 mm');
    });

    it('should display value in mm when less than 1000', () => {
      expect(formatLength(500, MeasurementSystem.Metric)).toBe('500 mm');
    });

    it('should display mm with up to 2 decimal places when less than 1000', () => {
      expect(formatLength(123.456, MeasurementSystem.Metric)).toBe('123.46 mm');
    });

    it('should display mm without trailing zeros when less than 1000', () => {
      expect(formatLength(100.1, MeasurementSystem.Metric)).toBe('100.1 mm');
    });

    it('should display value in m when equal to 1000', () => {
      expect(formatLength(1000, MeasurementSystem.Metric)).toBe('1 m');
    });

    it('should display value in m when greater than 1000', () => {
      expect(formatLength(1500, MeasurementSystem.Metric)).toBe('1.5 m');
    });

    it('should display m with up to 2 decimal places when greater than 1000', () => {
      expect(formatLength(1234, MeasurementSystem.Metric)).toBe('1.23 m');
    });
  });

  describe('imperial formatting', () => {
    it('should return 0" for zero value', () => {
      expect(formatLength(0, MeasurementSystem.Imperial)).toBe('0"');
    });

    it('should display whole inches only when less than 1 foot', () => {
      // 25.4mm = 1 inch exactly
      expect(formatLength(25.4, MeasurementSystem.Imperial)).toBe('1"');
    });

    it('should display fractional inches only when feet is 0', () => {
      // 88.9mm = 3.5 inches → 3 1/2"
      expect(formatLength(88.9, MeasurementSystem.Imperial)).toBe('3 1/2"');
    });

    it('should display feet only when no remaining inches', () => {
      // 304.8mm = 12 inches = 1 foot exactly
      expect(formatLength(304.8, MeasurementSystem.Imperial)).toBe(`1'`);
    });

    it('should display feet and whole inches', () => {
      // 381mm = 15 inches = 1 foot 3 inches
      expect(formatLength(381, MeasurementSystem.Imperial)).toBe(`1' 3"`);
    });

    it('should display feet and fractional inches', () => {
      // 371.475mm = 14.625 inches = 1 foot 2 5/8 inches
      expect(formatLength(371.475, MeasurementSystem.Imperial)).toBe(`1' 2 5/8"`);
    });

    it('should simplify fractions correctly (4/8 → 1/2)', () => {
      // 88.9mm ≈ 3.5" → 28/8 → whole=3, frac=4/8 → 1/2
      expect(formatLength(88.9, MeasurementSystem.Imperial)).toBe('3 1/2"');
    });

    it('should simplify fractions correctly (6/8 → 3/4)', () => {
      // 3.75" = 95.25mm → 3 6/8 → 3 3/4"
      expect(formatLength(95.25, MeasurementSystem.Imperial)).toBe('3 3/4"');
    });

    it('should simplify fractions correctly (2/8 → 1/4)', () => {
      // 3.25" = 82.55mm → 3 2/8 → 3 1/4"
      expect(formatLength(82.55, MeasurementSystem.Imperial)).toBe('3 1/4"');
    });

    it('should keep unsimplifiable fractions (1/8)', () => {
      // 79.375mm = 3.125" → 3 1/8"
      expect(formatLength(79.375, MeasurementSystem.Imperial)).toBe('3 1/8"');
    });

    it('should keep unsimplifiable fractions (3/8)', () => {
      // 3.375" = 85.725mm → 3 3/8"
      expect(formatLength(85.725, MeasurementSystem.Imperial)).toBe('3 3/8"');
    });

    it('should carry eighths rounding into feet when remaining inches rounds to 12"', () => {
      // feet=1, remaining≈11.9375" → eighths = round(95.5) = 96 → carry to feet=2
      // 1' + 11.9375" = 24" - 0.0625" ≈ 608.0125mm
      expect(formatLength(608.0125, MeasurementSystem.Imperial)).toBe(`2'`);
    });
  });
});
