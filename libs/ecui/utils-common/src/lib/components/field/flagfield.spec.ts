import { FlagField } from './flagfield';

describe('FlagField', () => {

  describe('testFlag', () => {
    it('should testFlag', () => { // COVERAGE_ONLY
      let value: boolean;
      value = FlagField.testFlag(0, 1);
      expect(value).toBe(false);

      value = FlagField.testFlag(1, 1);
      expect(value).toBe(true);

      value = FlagField.testFlag(undefined, 1);
    });
  });

  describe('setFlag', () => {
    it('should setFlag', () => {
      let value: number;
      value = FlagField.setFlag(0, 1);
      expect(value).toBe(1);

      value = FlagField.setFlag(8, 2);
      expect(value).toBe(10);

      value = FlagField.setFlag(8, 0);
      expect(value).toBe(8);
    });
  });

  describe('clearFlag', () => {
    it('should clearFlag', () => {
      let value: number;
      value = FlagField.clearFlag(3, 1);
      expect(value).toBe(2);

      value = FlagField.clearFlag(8, 2);
      expect(value).toBe(8);
    });
  });

  describe('setOrClearFlag', () => {
    it('should setOrClearFlag', () => {
      let value: number;
      value = FlagField.setOrClearFlag(0, 1, true);
      expect(value).toBe(1);

      value = FlagField.setOrClearFlag(3, 1, false);
      expect(value).toBe(2);
    });
  });

  describe('general', () => {
    it('flagfield - set, test and clear flags', () => {
      expect(FlagField.testFlag(1, 1)).toBeTruthy();
      expect(FlagField.testFlag(0, 0)).toBeFalsy();

      expect(FlagField.setFlag(0, 0)).toEqual(0);
      expect(FlagField.setFlag(1, 1)).toEqual(1);

      expect(FlagField.clearFlag(0, 0)).toEqual(0);
      expect(FlagField.clearFlag(1, 1)).toEqual(0);

      expect(FlagField.setOrClearFlag(0, 0, false)).toEqual(0);
      expect(FlagField.setOrClearFlag(1, 1, true)).toEqual(1);
    });
  });

});
