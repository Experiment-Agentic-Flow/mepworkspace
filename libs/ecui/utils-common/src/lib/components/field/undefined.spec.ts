import { Undefined } from './undefined';

describe('Undefined', () => {
  describe('toZero', () => {
    it('should return 0 when value is undefined', () => {
      expect(Undefined.toZero(undefined)).toBe(0);
    });

    it('should return 0 when value is null', () => {
      expect(Undefined.toZero(null as unknown as number)).toBe(0);
    });

    it('should return input value when value is a positive number', () => {
      expect(Undefined.toZero(1)).toBe(1);
    });

    it('should return input value when value is a negative number', () => {
      expect(Undefined.toZero(-5)).toBe(-5);
    });

    it('should return 0 when value is 0', () => {
      expect(Undefined.toZero(0)).toBe(0);
    });
  });

  describe('toOne', () => {
    it('should return 1 when value is undefined', () => {
      expect(Undefined.toOne(undefined)).toBe(1);
    });

    it('should return 1 when value is null', () => {
      expect(Undefined.toOne(null as unknown as number)).toBe(1);
    });

    it('should return 0 when value is 0', () => {
      expect(Undefined.toOne(0)).toBe(0);
    });

    it('should return input value when value is a positive number', () => {
      expect(Undefined.toOne(5)).toBe(5);
    });

    it('should return input value when value is a negative number', () => {
      expect(Undefined.toOne(-3)).toBe(-3);
    });
  });

  describe('toFalse', () => {
    it('should return false when value is undefined', () => {
      expect(Undefined.toFalse(undefined)).toBe(false);
    });

    it('should return false when value is null', () => {
      expect(Undefined.toFalse(null as unknown as boolean)).toBe(false);
    });

    it('should return false when value is false', () => {
      expect(Undefined.toFalse(false)).toBe(false);
    });

    it('should return true when value is true', () => {
      expect(Undefined.toFalse(true)).toBe(true);
    });
  });

  describe('toValue', () => {
    it('should return defaultValue when value is undefined', () => {
      expect(Undefined.toValue(undefined, 0)).toBe(0);
    });

    it('should return defaultValue when value is null', () => {
      expect(Undefined.toValue(null as unknown as number, 42)).toBe(42);
    });

    it('should return input value when value is defined', () => {
      const result = Undefined.toValue(1, 0);
      expect(result).toBe(1);
      expect(result).not.toBe(0);
    });

    it('should return 0 and not defaultValue when value is 0', () => {
      const result = Undefined.toValue(0, 99);
      expect(result).toBe(0);
      expect(result).not.toBe(99);
    });
  });
});
