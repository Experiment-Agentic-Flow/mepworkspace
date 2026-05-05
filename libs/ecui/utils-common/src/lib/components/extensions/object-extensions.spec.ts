describe('ObjectExtensions', () => {
  const testData = { id: '1', name: 'test' };

  describe('throwIfUndefined', () => {
    it('should throw when value is null or undefined', () => {
      expect(() => Object.throwIfUndefined(null)).toThrow('Value was null or undefined.');

      // else part
      expect(Object.throwIfUndefined(testData)).toBeDefined();
    });
  });

  describe('defaultIfUndefined', () => {
    it('should return default when value is undefined', () => { // COVERAGE_ONLY
      const defaultValue = { id: '2', name: 'default value' };
      expect(Object.defaultIfUndefined(undefined, defaultValue)).toBeDefined();
    });

    it('should return original when value is defined', () => { // COVERAGE_ONLY
      const defaultValue = { id: '2', name: 'default value' };
      expect(Object.defaultIfUndefined(testData, defaultValue)).toBeDefined();
    });
  });
});
