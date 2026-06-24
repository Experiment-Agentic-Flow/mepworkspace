import { NonDeletedPipe } from './non-deleted-pipe';

describe('NonDeletedPipe', () => {
  let subject: NonDeletedPipe;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new NonDeletedPipe();
  });

  describe('transform', () => {
    it('should return empty array when items is undefined', () => {
      expect(subject.transform(undefined, undefined)).toEqual([]);
    });

    it('should return empty array when items is null', () => {
      expect(subject.transform(null, undefined)).toEqual([]);
    });

    it('should return all items when items is empty array', () => {
      expect(subject.transform([], undefined)).toEqual([]);
    });

    it('should filter out items where isDeleted is true when no property is provided', () => {
      const items = [
        { name: 'active', isDeleted: false },
        { name: 'deleted', isDeleted: true },
      ];
      const result = subject.transform(items, undefined);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('active');
    });

    it('should keep items where isDeleted is false or undefined when no property is provided', () => {
      const items = [
        { name: 'a', isDeleted: false },
        { name: 'b', isDeleted: undefined },
        { name: 'c' },
      ];
      expect(subject.transform(items, undefined)).toHaveLength(3);
    });

    it('should filter out items where the specified property value is true', () => {
      const items = [
        { flag: true, label: 'yes' },
        { flag: false, label: 'no' },
        { flag: undefined, label: 'undef' },
      ];
      const result = subject.transform(items, 'flag');
      expect(result).toHaveLength(2);
      expect(result.map((i) => i.label)).toEqual(['no', 'undef']);
    });

    it('should support nested property path when property uses dot notation', () => {
      const items = [
        { meta: { removed: true }, label: 'gone' },
        { meta: { removed: false }, label: 'here' },
      ];
      const result = subject.transform(items, 'meta.removed');
      expect(result).toHaveLength(1);
      expect(result[0].label).toBe('here');
    });
  });

  describe('getPropertyValue', () => {
    it('should return undefined when item is undefined and property is empty', () => {
      expect(subject.getPropertyValue(undefined, '')).toBeUndefined();
    });

    it('should return the item itself when property is falsy', () => {
      const item = { id: 1 };
      expect(subject.getPropertyValue(item, '')).toBe(item);
    });

    it('should return the direct property value when property has no dots', () => {
      const item = { isDeleted: true };
      expect(subject.getPropertyValue(item, 'isDeleted')).toBe(true);
    });

    it('should return nested value when property uses dot notation', () => {
      const item = { a: { b: { c: 42 } } };
      expect(subject.getPropertyValue(item, 'a.b.c')).toBe(42);
    });

    it('should return undefined when the final property in the path does not exist', () => {
      const item = { a: { b: {} } };
      expect(subject.getPropertyValue(item, 'a.b.missing')).toBeUndefined();
    });
  });
});
