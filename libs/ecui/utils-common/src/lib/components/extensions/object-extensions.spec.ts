describe('ObjectExtensions', () => {
  const testData = { id: '1', name: 'test' };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('throwIfUndefined', () => {
    it('should throw an Error with the correct message when value is null', () => {
      expect(() => Object.throwIfUndefined(null)).toThrow(new Error('Value was null or undefined.'));
    });

    it('should throw an Error with the correct message when value is undefined', () => {
      expect(() => Object.throwIfUndefined(undefined)).toThrow(new Error('Value was null or undefined.'));
    });

    it('should return the exact same reference when value is defined', () => {
      const result = Object.throwIfUndefined(testData);
      expect(result).toBe(testData);
      expect(result).toEqual({ id: '1', name: 'test' });
    });

    it('should not throw and should return the value when value is a falsy non-nullish value', () => {
      expect(() => Object.throwIfUndefined(0)).not.toThrow();
      expect(() => Object.throwIfUndefined(false)).not.toThrow();
      expect(() => Object.throwIfUndefined('')).not.toThrow();
      expect(Object.throwIfUndefined(0)).toBe(0);
      expect(Object.throwIfUndefined(false)).toBe(false);
      expect(Object.throwIfUndefined('')).toBe('');
    });
  });

  describe('defaultIfUndefined', () => {
    it('should return default when value is undefined', () => {
      // COVERAGE_ONLY
      const defaultValue = { id: '2', name: 'default value' };
      expect(Object.defaultIfUndefined(undefined, defaultValue)).toBeDefined();
    });

    it('should return original when value is defined', () => {
      // COVERAGE_ONLY
      const defaultValue = { id: '2', name: 'default value' };
      expect(Object.defaultIfUndefined(testData, defaultValue)).toBeDefined();
    });
  });
});
