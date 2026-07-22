import { FlagField } from './flagfield';

describe('FlagField', () => {
  describe('testFlag', () => {
    it('should testFlag', () => {
      // COVERAGE_ONLY
      let value: boolean;
      value = FlagField.testFlag(0, 1);
      expect(value).toBe(false);

      value = FlagField.testFlag(1, 1);
      expect(value).toBe(true);

      value = FlagField.testFlag(undefined, 1);
    });

    it('should return true when testing a flag that is set', () => {
      expect(FlagField.testFlag(1, 1)).toBe(true);
    });

    it('should return false when testing a flag that is not set', () => {
      expect(FlagField.testFlag(0, 1)).toBe(false);
    });

    it('should return false when testing flag zero on zero value', () => {
      expect(FlagField.testFlag(0, 0)).toBe(false);
    });

    it('should treat undefined value as zero when testing a flag', () => {
      expect(FlagField.testFlag(undefined, 1)).toBe(false);
      expect(FlagField.testFlag(undefined, 0)).toBe(false);
    });

    it('should correctly test an isolated bit within a multi-bit value', () => {
      expect(FlagField.testFlag(0b1010, 0b0010)).toBe(true);
      expect(FlagField.testFlag(0b1010, 0b0001)).toBe(false);
    });
  });

  describe('setFlag', () => {
    it('should return the flag value when setting a flag on zero', () => {
      expect(FlagField.setFlag(0, 1)).toBe(1);
    });

    it('should combine existing bits with new flag when setting a flag on non-zero value', () => {
      expect(FlagField.setFlag(8, 2)).toBe(10);
    });

    it('should return the original value unchanged when setting flag zero', () => {
      expect(FlagField.setFlag(8, 0)).toBe(8);
    });

    it('should return zero when setting flag zero on zero', () => {
      expect(FlagField.setFlag(0, 0)).toBe(0);
    });

    it('should return the same value when setting a flag that is already set', () => {
      expect(FlagField.setFlag(1, 1)).toBe(1);
    });

    it('should treat undefined value as zero when setting a flag', () => {
      expect(FlagField.setFlag(undefined, 5)).toBe(5);
    });
  });

  describe('clearFlag', () => {
    it('should remove the specified bit when clearing a flag that is set', () => {
      expect(FlagField.clearFlag(3, 1)).toBe(2);
    });

    it('should return the original value unchanged when clearing a flag that is not set', () => {
      expect(FlagField.clearFlag(8, 2)).toBe(8);
    });

    it('should return zero when clearing all bits on zero', () => {
      expect(FlagField.clearFlag(0, 0)).toBe(0);
    });

    it('should return zero when clearing the only set flag', () => {
      expect(FlagField.clearFlag(1, 1)).toBe(0);
    });

    it('should treat undefined value as zero when clearing a flag', () => {
      expect(FlagField.clearFlag(undefined, 1)).toBe(0);
    });
  });

  describe('setOrClearFlag', () => {
    it('should set the flag when setFlag is true', () => {
      expect(FlagField.setOrClearFlag(0, 1, true)).toBe(1);
    });

    it('should clear the flag when setFlag is false', () => {
      expect(FlagField.setOrClearFlag(3, 1, false)).toBe(2);
    });

    it('should return zero when calling setOrClearFlag with clear on zero value', () => {
      expect(FlagField.setOrClearFlag(0, 0, false)).toBe(0);
    });

    it('should return the same value when calling setOrClearFlag with set on already-set flag', () => {
      expect(FlagField.setOrClearFlag(1, 1, true)).toBe(1);
    });

    it('should delegate to setFlag when setFlag argument is true', () => {
      expect(FlagField.setOrClearFlag(8, 2, true)).toBe(FlagField.setFlag(8, 2));
    });

    it('should delegate to clearFlag when setFlag argument is false', () => {
      expect(FlagField.setOrClearFlag(3, 1, false)).toBe(FlagField.clearFlag(3, 1));
    });
  });
});
