import { Undefined } from './undefined';

describe('Undefined', () => {
  describe('toZero', () => {
    it('should return 0 when value is undefined', () => {
      expect(Undefined.toZero(undefined)).toEqual(0);
    });

    it('should return input value when value is defined', () => {
      expect(Undefined.toZero(1)).toEqual(1);
    });
  });

  describe('toOne', () => {
    it('should return 1 when value is undefined', () => {
      expect(Undefined.toOne(undefined)).toEqual(1);
    });

    it('should return input value when value is defined', () => {
      expect(Undefined.toOne(0)).toEqual(0);
    });
  });

  describe('toFalse', () => {
    it('should return false when value is undefined', () => {
      expect(Undefined.toFalse(undefined)).toEqual(false);
    });

    it('should return input boolean value when value is defined', () => {
      expect(Undefined.toFalse(false)).toEqual(false);
      expect(Undefined.toFalse(true)).toEqual(true);
    });
  });

  describe('toValue', () => {
    it('should return defaultValue when value is undefined', () => {
      expect(Undefined.toValue(undefined, 0)).toEqual(0);
    });

    it('should return input value when value is defined', () => {
      expect(Undefined.toValue(1, 0)).toEqual(1);
    });
  });
});
