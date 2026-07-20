import './array-extensions';

describe('ArrayExtensions.ts tests', () => {
  let subject: Array<number>;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = [1, 3, 2];
  });

  describe('clear', () => {
    it('should set length to 0 when called on a non-empty array', () => {
      subject.clear();
      expect(subject.length).toEqual(0);
    });
  });

  describe('mustFind', () => {
    it('should return the first matching element when predicate is satisfied', () => {
      expect(subject.mustFind((a) => a > 2)).toEqual(3);
    });

    it('should throw an error when no element matches the predicate', () => {
      expect(() => subject.mustFind((a) => a < 1)).toThrow('Sequence contains no matching element');
    });
  });

  describe('last', () => {
    it('should return the last element when array is non-empty', () => {
      expect(subject.last()).toEqual(2);
    });

    it('should return undefined when array is empty', () => {
      subject.clear();
      expect(subject.last()).toBeUndefined();
    });
  });

  describe('max', () => {
    it('should return the maximum value when no comparator is provided', () => {
      expect(subject.max()).toEqual(3);
    });

    it('should return the last element when comparator always returns a positive value', () => {
      expect(subject.max((a, b) => 2)).toEqual(2);
    });

    it('should return null when array is empty', () => {
      subject.clear();
      expect(subject.max()).toEqual(null);
    });
  });

  describe('findAndRemove', () => {
    it('should return the found element and remove it from the array when predicate matches', () => {
      const result = subject.findAndRemove((a) => a === 2);
      expect(result).toEqual(2);
      expect(subject).toEqual([1, 3]);
    });

    it('should return undefined and leave the array unchanged when no element matches', () => {
      const result = subject.findAndRemove((a) => a === 7);
      expect(result).toBeUndefined();
      expect(subject).toEqual([1, 3, 2]);
    });
  });

  describe('replace', () => {
    it('should replace the element in-place and return true when element exists in array', () => {
      expect(subject.replace(2, 7)).toEqual(true);
      expect(subject).toEqual([1, 3, 7]);
    });

    it('should return false and leave array unchanged when element does not exist', () => {
      expect(subject.replace(6, 7)).toEqual(false);
      expect(subject).toEqual([1, 3, 2]);
    });
  });

  describe('remove', () => {
    it('should remove the element and return true when element exists in array', () => {
      expect(subject.remove(2)).toEqual(true);
      expect(subject).toEqual([1, 3]);
    });

    it('should return false and leave array unchanged when element does not exist', () => {
      expect(subject.remove(6)).toEqual(false);
      expect(subject).toEqual([1, 3, 2]);
    });
  });

  describe('removeAtIndex', () => {
    it('should remove the element at the given index and return true when index is valid', () => {
      expect(subject.removeAtIndex(1)).toEqual(true);
      expect(subject).toEqual([1, 2]);
    });

    it('should return false and leave array unchanged when index is negative', () => {
      expect(subject.removeAtIndex(-1)).toEqual(false);
      expect(subject).toEqual([1, 3, 2]);
    });

    it('should return false and leave array unchanged when index is out of bounds', () => {
      expect(subject.removeAtIndex(10)).toEqual(false);
      expect(subject).toEqual([1, 3, 2]);
    });
  });

  describe('min', () => {
    it('should return the minimum value when no comparator is provided', () => {
      expect(subject.min(null)).toEqual(1);
    });

    it('should return the first element when comparator always returns a non-negative value', () => {
      expect(subject.min((a, b) => null)).toEqual(1);
    });

    it('should return null-ish (undefined) when array is empty and no comparator is provided', () => {
      subject.clear();
      expect(subject.min(null)).toBeUndefined();
    });
  });

  describe('some', () => {
    it('should return true when some element satisfies the predicate', () => {
      expect(subject.some((a) => a === 3)).toBe(true);
    });

    it('should return false when no element satisfies the predicate', () => {
      expect(subject.some((a) => a === 0)).toBe(false);
    });

    it('should return false when array is empty and predicate is checked', () => {
      expect(([] as number[]).some((a) => a === 3)).toBe(false);
    });
  });
});
