describe('ObjectExtensions', () => {
  const testData = { id: '1', name: 'test' };
  it('throwIfUndefined', () => {
    expect(() => Object.throwIfUndefined(null)).toThrowError('Value was null or undefined.');

    // else part
    expect(Object.throwIfUndefined(testData)).toBeDefined();
  });

  it('undefinedIfNull', () => {
    expect(Object.undefinedIfNull(null)).toBeUndefined();

    expect(Object.undefinedIfNull(undefined)).toBeUndefined();

    // else part
    expect(Object.undefinedIfNull(testData)).toBeDefined();
  });

  it('defaultIfUndefined', () => {
    const defaultValue = { id: '2', name: 'default value' };
    expect(Object.defaultIfUndefined(undefined, defaultValue)).toBeDefined();
    expect(Object.defaultIfUndefined(testData, defaultValue)).toBeDefined();
  });
});
