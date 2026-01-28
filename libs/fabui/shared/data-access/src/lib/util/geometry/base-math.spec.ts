import { BaseMath } from './base-math';

describe('BaseMath', () => {
  describe('isZero', () => {
    it('should return true for zero', () => {
      expect(BaseMath.isZero(0)).toBe(true);
    });

    it('should return true for values within precision threshold', () => {
      expect(BaseMath.isZero(0.000001)).toBe(true);
      expect(BaseMath.isZero(-0.000001)).toBe(true);
    });

    it('should return false for values outside precision threshold', () => {
      expect(BaseMath.isZero(0.1)).toBe(false);
      expect(BaseMath.isZero(-0.1)).toBe(false);
    });

    it('should respect custom precision digits', () => {
      expect(BaseMath.isZero(0.001, 2)).toBe(true);
      expect(BaseMath.isZero(0.001, 3)).toBe(false);
    });
  });

  describe('isNotZero', () => {
    it('should return false for zero', () => {
      expect(BaseMath.isNotZero(0)).toBe(false);
    });

    it('should return false for values within precision threshold', () => {
      expect(BaseMath.isNotZero(0.000001)).toBe(false);
    });

    it('should return true for values outside precision threshold', () => {
      expect(BaseMath.isNotZero(0.1)).toBe(true);
      expect(BaseMath.isNotZero(-0.1)).toBe(true);
    });
  });

  describe('isMoreOrEqualsZero', () => {
    it('should return true for zero', () => {
      expect(BaseMath.isMoreOrEqualsZero(0)).toBe(true);
    });

    it('should return true for positive values', () => {
      expect(BaseMath.isMoreOrEqualsZero(1)).toBe(true);
      expect(BaseMath.isMoreOrEqualsZero(0.1)).toBe(true);
    });

    it('should return false for negative values outside threshold', () => {
      expect(BaseMath.isMoreOrEqualsZero(-0.1)).toBe(false);
    });

    it('should return true for small negative values within threshold', () => {
      expect(BaseMath.isMoreOrEqualsZero(-0.000001)).toBe(true);
    });
  });

  describe('isLessOrEqualsZero', () => {
    it('should return true for zero', () => {
      expect(BaseMath.isLessOrEqualsZero(0)).toBe(true);
    });

    it('should return true for negative values', () => {
      expect(BaseMath.isLessOrEqualsZero(-1)).toBe(true);
      expect(BaseMath.isLessOrEqualsZero(-0.1)).toBe(true);
    });

    it('should return false for positive values outside threshold', () => {
      expect(BaseMath.isLessOrEqualsZero(0.1)).toBe(false);
    });

    it('should return true for small positive values within threshold', () => {
      expect(BaseMath.isLessOrEqualsZero(0.000001)).toBe(true);
    });
  });

  describe('isEquals', () => {
    it('should return true for equal values', () => {
      expect(BaseMath.isEquals(1, 1)).toBe(true);
      expect(BaseMath.isEquals(0, 0)).toBe(true);
    });

    it('should return true for values within precision threshold', () => {
      expect(BaseMath.isEquals(1.000001, 1.000002)).toBe(true);
      expect(BaseMath.isEquals(10.000001, 10.000002)).toBe(true);
    });

    it('should return false for values outside precision threshold', () => {
      expect(BaseMath.isEquals(1, 1.1)).toBe(false);
      expect(BaseMath.isEquals(1, 0.9)).toBe(false);
    });

    it('should respect custom precision digits', () => {
      expect(BaseMath.isEquals(1.001, 1.002, 2)).toBe(true);
      expect(BaseMath.isEquals(1.001, 1.002, 3)).toBe(false);
    });
  });

  describe('isNotEquals', () => {
    it('should return false for equal values', () => {
      expect(BaseMath.isNotEquals(1, 1)).toBe(false);
    });

    it('should return false for values within precision threshold', () => {
      expect(BaseMath.isNotEquals(1.000001, 1.000002)).toBe(false);
    });

    it('should return true for values outside precision threshold', () => {
      expect(BaseMath.isNotEquals(1, 1.1)).toBe(true);
      expect(BaseMath.isNotEquals(1, 0.9)).toBe(true);
    });
  });

  describe('isMoreOrEquals', () => {
    it('should return true when x > y', () => {
      expect(BaseMath.isMoreOrEquals(2, 1)).toBe(true);
      expect(BaseMath.isMoreOrEquals(1.1, 1)).toBe(true);
    });

    it('should return true when x equals y within precision', () => {
      expect(BaseMath.isMoreOrEquals(1, 1)).toBe(true);
      expect(BaseMath.isMoreOrEquals(1.000001, 1.000002)).toBe(true);
    });

    it('should return false when x < y', () => {
      expect(BaseMath.isMoreOrEquals(1, 2)).toBe(false);
      expect(BaseMath.isMoreOrEquals(1, 1.1)).toBe(false);
    });
  });

  describe('isMore', () => {
    it('should return true when x > y', () => {
      expect(BaseMath.isMore(2, 1)).toBe(true);
      expect(BaseMath.isMore(1.1, 1)).toBe(true);
    });

    it('should return false when x equals y within precision', () => {
      expect(BaseMath.isMore(1, 1)).toBe(false);
      expect(BaseMath.isMore(1.000001, 1.000002)).toBe(false);
    });

    it('should return false when x < y', () => {
      expect(BaseMath.isMore(1, 2)).toBe(false);
      expect(BaseMath.isMore(1, 1.1)).toBe(false);
    });
  });

  describe('isLessOrEquals', () => {
    it('should return true when x < y', () => {
      expect(BaseMath.isLessOrEquals(1, 2)).toBe(true);
      expect(BaseMath.isLessOrEquals(1, 1.1)).toBe(true);
    });

    it('should return true when x equals y within precision', () => {
      expect(BaseMath.isLessOrEquals(1, 1)).toBe(true);
      expect(BaseMath.isLessOrEquals(1.000001, 1.000002)).toBe(true);
    });

    it('should return false when x > y', () => {
      expect(BaseMath.isLessOrEquals(2, 1)).toBe(false);
      expect(BaseMath.isLessOrEquals(1.1, 1)).toBe(false);
    });
  });

  describe('isLess', () => {
    it('should return true when x < y', () => {
      expect(BaseMath.isLess(1, 2)).toBe(true);
      expect(BaseMath.isLess(1, 1.1)).toBe(true);
    });

    it('should return false when x equals y within precision', () => {
      expect(BaseMath.isLess(1, 1)).toBe(false);
      expect(BaseMath.isLess(1.000001, 1.000002)).toBe(false);
    });

    it('should return false when x > y', () => {
      expect(BaseMath.isLess(2, 1)).toBe(false);
      expect(BaseMath.isLess(1.1, 1)).toBe(false);
    });
  });

  describe('getCompareValue', () => {
    it('should return correct threshold for given digits', () => {
      expect(BaseMath.getCompareValue(1)).toBeCloseTo(0.09, 2);
      expect(BaseMath.getCompareValue(2)).toBeCloseTo(0.009, 3);
      expect(BaseMath.getCompareValue(5)).toBeCloseTo(0.000009, 6);
    });

    it('should decrease threshold with more digits', () => {
      const threshold3 = BaseMath.getCompareValue(3);
      const threshold4 = BaseMath.getCompareValue(4);
      expect(threshold4).toBeLessThan(threshold3);
    });
  });

  describe('round', () => {
    it('should round to specified decimal places', () => {
      expect(BaseMath.round(1.234, 2)).toBe(1.23);
      expect(BaseMath.round(1.235, 2)).toBe(1.24);
      expect(BaseMath.round(1.236, 2)).toBe(1.24);
    });

    it('should default to 1 decimal place', () => {
      expect(BaseMath.round(1.234)).toBe(1.2);
      expect(BaseMath.round(1.25)).toBe(1.3);
    });

    it('should handle negative numbers', () => {
      expect(BaseMath.round(-1.234, 2)).toBe(-1.23);
      expect(BaseMath.round(-1.236, 2)).toBe(-1.24);
    });

    it('should handle zero decimal places', () => {
      expect(BaseMath.round(1.5, 0)).toBe(2);
      expect(BaseMath.round(1.4, 0)).toBe(1);
    });

    it('should handle zero', () => {
      expect(BaseMath.round(0, 2)).toBe(0);
    });
  });

  describe('convertDegreesToRadians', () => {
    it('should convert 0 degrees to 0 radians', () => {
      expect(BaseMath.convertDegreesToRadians(0)).toBe(0);
    });

    it('should convert 180 degrees to PI radians', () => {
      expect(BaseMath.convertDegreesToRadians(180)).toBeCloseTo(Math.PI, 10);
    });

    it('should convert 90 degrees to PI/2 radians', () => {
      expect(BaseMath.convertDegreesToRadians(90)).toBeCloseTo(Math.PI / 2, 10);
    });

    it('should convert 360 degrees to 2*PI radians', () => {
      expect(BaseMath.convertDegreesToRadians(360)).toBeCloseTo(2 * Math.PI, 10);
    });

    it('should handle negative degrees', () => {
      expect(BaseMath.convertDegreesToRadians(-90)).toBeCloseTo(-Math.PI / 2, 10);
    });
  });

  describe('convertRadiansToDegrees', () => {
    it('should convert 0 radians to 0 degrees', () => {
      expect(BaseMath.convertRadiansToDegrees(0)).toBe(0);
    });

    it('should convert PI radians to 180 degrees', () => {
      expect(BaseMath.convertRadiansToDegrees(Math.PI)).toBeCloseTo(180, 10);
    });

    it('should convert PI/2 radians to 90 degrees', () => {
      expect(BaseMath.convertRadiansToDegrees(Math.PI / 2)).toBeCloseTo(90, 10);
    });

    it('should convert 2*PI radians to 360 degrees', () => {
      expect(BaseMath.convertRadiansToDegrees(2 * Math.PI)).toBeCloseTo(360, 10);
    });

    it('should handle negative radians', () => {
      expect(BaseMath.convertRadiansToDegrees(-Math.PI / 2)).toBeCloseTo(-90, 10);
    });
  });

  describe('convertInchesToMM', () => {
    it('should convert 0 inches to 0 mm', () => {
      expect(BaseMath.convertInchesToMM(0)).toBe(0);
    });

    it('should convert 1 inch to 25.4 mm', () => {
      expect(BaseMath.convertInchesToMM(1)).toBe(25.4);
    });

    it('should convert 10 inches to 254 mm', () => {
      expect(BaseMath.convertInchesToMM(10)).toBe(254);
    });

    it('should handle fractional inches', () => {
      expect(BaseMath.convertInchesToMM(0.5)).toBe(12.7);
    });

    it('should handle negative values', () => {
      expect(BaseMath.convertInchesToMM(-1)).toBe(-25.4);
    });
  });

  describe('convertMMToInches', () => {
    it('should convert 0 mm to 0 inches', () => {
      expect(BaseMath.convertMMToInches(0)).toBe(0);
    });

    it('should convert 25.4 mm to 1 inch', () => {
      expect(BaseMath.convertMMToInches(25.4)).toBeCloseTo(1, 10);
    });

    it('should convert 254 mm to 10 inches', () => {
      expect(BaseMath.convertMMToInches(254)).toBeCloseTo(10, 10);
    });

    it('should handle fractional mm', () => {
      expect(BaseMath.convertMMToInches(12.7)).toBeCloseTo(0.5, 10);
    });

    it('should handle negative values', () => {
      expect(BaseMath.convertMMToInches(-25.4)).toBeCloseTo(-1, 10);
    });
  });

  describe('convertFeetToMM', () => {
    it('should convert 0 feet to 0 mm', () => {
      expect(BaseMath.convertFeetToMM(0)).toBe(0);
    });

    it('should convert 1 foot to 304.8 mm', () => {
      expect(BaseMath.convertFeetToMM(1)).toBe(304.8);
    });

    it('should convert 10 feet to 3048 mm', () => {
      expect(BaseMath.convertFeetToMM(10)).toBe(3048);
    });

    it('should handle fractional feet', () => {
      expect(BaseMath.convertFeetToMM(0.5)).toBe(152.4);
    });

    it('should handle negative values', () => {
      expect(BaseMath.convertFeetToMM(-1)).toBe(-304.8);
    });
  });

  describe('convertMMToFeet', () => {
    it('should convert 0 mm to 0 feet', () => {
      expect(BaseMath.convertMMToFeet(0)).toBe(0);
    });

    it('should convert 304.8 mm to 1 foot', () => {
      expect(BaseMath.convertMMToFeet(304.8)).toBeCloseTo(1, 10);
    });

    it('should convert 3048 mm to 10 feet', () => {
      expect(BaseMath.convertMMToFeet(3048)).toBeCloseTo(10, 10);
    });

    it('should handle fractional mm', () => {
      expect(BaseMath.convertMMToFeet(152.4)).toBeCloseTo(0.5, 10);
    });

    it('should handle negative values', () => {
      expect(BaseMath.convertMMToFeet(-304.8)).toBeCloseTo(-1, 10);
    });
  });

  describe('getRandomInt', () => {
    it('should return a value within range (inclusive)', () => {
      for (let i = 0; i < 100; i++) {
        const result = BaseMath.getRandomInt(1, 10);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(10);
        expect(Number.isInteger(result)).toBe(true);
      }
    });

    it('should return min when min equals max', () => {
      expect(BaseMath.getRandomInt(5, 5)).toBe(5);
    });

    it('should handle negative ranges', () => {
      for (let i = 0; i < 100; i++) {
        const result = BaseMath.getRandomInt(-10, -1);
        expect(result).toBeGreaterThanOrEqual(-10);
        expect(result).toBeLessThanOrEqual(-1);
        expect(Number.isInteger(result)).toBe(true);
      }
    });

    it('should include both min and max values over many iterations', () => {
      const results = new Set<number>();
      for (let i = 0; i < 1000; i++) {
        results.add(BaseMath.getRandomInt(1, 3));
      }
      expect(results.has(1)).toBe(true);
      expect(results.has(2)).toBe(true);
      expect(results.has(3)).toBe(true);
    });
  });

  describe('clamp', () => {
    it('should return the value when within range', () => {
      expect(BaseMath.clamp(5, 0, 10)).toBe(5);
      expect(BaseMath.clamp(0, 0, 10)).toBe(0);
      expect(BaseMath.clamp(10, 0, 10)).toBe(10);
    });

    it('should return min when value is below range', () => {
      expect(BaseMath.clamp(-5, 0, 10)).toBe(0);
      expect(BaseMath.clamp(-100, 0, 10)).toBe(0);
    });

    it('should return max when value is above range', () => {
      expect(BaseMath.clamp(15, 0, 10)).toBe(10);
      expect(BaseMath.clamp(100, 0, 10)).toBe(10);
    });

    it('should handle negative ranges', () => {
      expect(BaseMath.clamp(-5, -10, -1)).toBe(-5);
      expect(BaseMath.clamp(-15, -10, -1)).toBe(-10);
      expect(BaseMath.clamp(0, -10, -1)).toBe(-1);
    });

    it('should handle fractional values', () => {
      expect(BaseMath.clamp(0.5, 0, 1)).toBe(0.5);
      expect(BaseMath.clamp(1.5, 0, 1)).toBe(1);
      expect(BaseMath.clamp(-0.5, 0, 1)).toBe(0);
    });
  });

  describe('lerp', () => {
    it('should return a when t = 0', () => {
      expect(BaseMath.lerp(0, 10, 0)).toBe(0);
      expect(BaseMath.lerp(5, 15, 0)).toBe(5);
    });

    it('should return b when t = 1', () => {
      expect(BaseMath.lerp(0, 10, 1)).toBe(10);
      expect(BaseMath.lerp(5, 15, 1)).toBe(15);
    });

    it('should return midpoint when t = 0.5', () => {
      expect(BaseMath.lerp(0, 10, 0.5)).toBe(5);
      expect(BaseMath.lerp(5, 15, 0.5)).toBe(10);
    });

    it('should interpolate correctly for various t values', () => {
      expect(BaseMath.lerp(0, 10, 0.25)).toBe(2.5);
      expect(BaseMath.lerp(0, 10, 0.75)).toBe(7.5);
    });

    it('should handle negative values', () => {
      expect(BaseMath.lerp(-10, 10, 0.5)).toBe(0);
      expect(BaseMath.lerp(-5, -15, 0.5)).toBe(-10);
    });

    it('should extrapolate when t > 1', () => {
      expect(BaseMath.lerp(0, 10, 2)).toBe(20);
    });

    it('should extrapolate when t < 0', () => {
      expect(BaseMath.lerp(0, 10, -1)).toBe(-10);
    });
  });

  describe('round-trip conversions', () => {
    it('should convert degrees to radians and back', () => {
      const degrees = 45;
      const radians = BaseMath.convertDegreesToRadians(degrees);
      const backToDegrees = BaseMath.convertRadiansToDegrees(radians);
      expect(backToDegrees).toBeCloseTo(degrees, 10);
    });

    it('should convert inches to mm and back', () => {
      const inches = 12.5;
      const mm = BaseMath.convertInchesToMM(inches);
      const backToInches = BaseMath.convertMMToInches(mm);
      expect(backToInches).toBeCloseTo(inches, 10);
    });

    it('should convert feet to mm and back', () => {
      const feet = 5.5;
      const mm = BaseMath.convertFeetToMM(feet);
      const backToFeet = BaseMath.convertMMToFeet(mm);
      expect(backToFeet).toBeCloseTo(feet, 10);
    });
  });
});
