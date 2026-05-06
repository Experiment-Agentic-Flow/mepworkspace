import './array-extensions';

// Test suite/class
describe('ArrayExtensions.ts tests', () => {
  let subject: Array<number>;

  // Setup
  beforeEach(() => {
    subject = [1, 3, 2];
  });

  describe('clear', () => {
    it('clear() success and set length to 0', () => {
      subject.clear();
      expect(subject.length).toEqual(0);
    });
  });

  describe('mustFind', () => {
    it('mustFind() success finding a > 2', () => {
      expect(subject.mustFind(a => a > 2)).toEqual(3);
    });

    it('mustFind() failure finding a < 1', () => {
      // Must use ()=> for toThrow
      expect(() => subject.mustFind(a => a < 1)).toThrow();
    });
  });

  describe('last', () => {
    it('last() succcess', () => {
      expect(subject.last()).toEqual(2);
    });

    it('last() succcess on empty array', () => {
      subject.clear();
      expect(subject.last()).toBeUndefined();
    });
  });

  describe('max', () => {
    it('max() success', () => {
      expect(subject.max()).toEqual(3);
      expect(subject.max((a, b) => 2)).toEqual(2);

      subject.clear();
      expect(subject.max()).toEqual(null);
    });
  });

  describe('findAndRemove', () => {
    it('findAndRemove() success', () => {
      expect(subject.findAndRemove(a => a === 2)).toEqual(2);

      // Not found
      expect(subject.findAndRemove(a => a === 7)).toEqual(undefined);
    });
  });

  describe('replace', () => {
    it('replace() success', () => {
      expect(subject.replace(2, 7)).toEqual(true);

      // Else part
      expect(subject.replace(6, 7)).toEqual(false);
    });
  });

  describe('remove', () => {
    it('remove() success', () => {
      expect(subject.remove(2)).toEqual(true);

      // Else part
      expect(subject.remove(6)).toEqual(false);
    });
  });

  describe('removeAtIndex', () => {
    it('removeAtIndex() success', () => {
      expect(subject.removeAtIndex(1)).toEqual(true);

      expect(subject.removeAtIndex(-1)).toEqual(false);
    });
  });

  describe('min', () => {
    it('min() success', () => {
      expect(subject.min((a, b) => null)).toEqual(1);
      expect(subject.min(null)).toEqual(1);
    });
  });

  // Tests that don't map to the extensions in this file
  describe('general', () => {
    it('any() success', () => {
      expect(subject.some(a => a === 3)).toBe(true);
    });

    it('any() failure', () => {
      expect(subject.some(a => a === 0)).toBe(false);
    });

    it('any() failure on empty array', () => {
      expect([].some(a => a == 3)).toBe(false);
    });
  });
});
