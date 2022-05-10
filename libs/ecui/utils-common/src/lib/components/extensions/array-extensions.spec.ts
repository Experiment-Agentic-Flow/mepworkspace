import './array-extensions';

// Test suite/class
describe('ArrayExtensions.ts tests', () => {
  let subject: Array<number>;

  // Setup
  beforeEach(() => {
    subject = [1, 3, 2];
  });

  // Test cases/methods
  it('any() success', () => {
    expect(subject.any(a => a === 3)).toBe(true);
  });

  it('any() failure', () => {
    expect(subject.any(a => a === 0)).toBe(false);
  });

  it('any() failure on empty array', () => {
    // tslint:disable-next-line: triple-equals
    expect([].any(a => a == 3)).toBe(false);
  });

  it('clear() success and set length to 0', () => {
    subject.clear();
    expect(subject.length).toEqual(0);
  });

  it('mustFind() success finding a > 2', () => {
    expect(subject.mustFind(a => a > 2)).toEqual(3);
  });

  it('mustFind() failure finding a < 1', () => {
    // Must use ()=> for toThrowError
    expect(() => subject.mustFind(a => a < 1)).toThrowError();
  });

  it('last() succcess', () => {
    expect(subject.last()).toEqual(2);
  });

  it('last() succcess on empty array', () => {
    subject.clear();
    expect(subject.last()).toBeUndefined();
  });

  it('max() success', () => {
    expect(subject.max()).toEqual(3);
    expect(subject.max((a, b) => 2)).toEqual(2);

    subject.clear();
    expect(subject.max()).toEqual(null);
  });

  it('findAndRemove() success', () => {
    expect(subject.findAndRemove(a => a === 2)).toEqual(2);

    // Not found
    expect(subject.findAndRemove(a => a === 7)).toEqual(undefined);
  });

  it('replace() success', () => {
    expect(subject.replace(2, 7)).toEqual(true);

    // Else part
    expect(subject.replace(6, 7)).toEqual(false);
  });

  it('remove() success', () => {
    expect(subject.remove(2)).toEqual(true);

    // Else part
    expect(subject.remove(6)).toEqual(false);
  });
  it('removeAtIndex() success', () => {
    expect(subject.removeAtIndex(1)).toEqual(true);

    expect(subject.removeAtIndex(-1)).toEqual(false);
  });

  it('min() success', () => {
    expect(subject.min((a, b) => null)).toEqual(1);
    expect(subject.min(null)).toEqual(1);
  });
});
