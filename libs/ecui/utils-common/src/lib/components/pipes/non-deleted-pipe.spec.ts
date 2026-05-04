import { NonDeletedPipe } from './non-deleted-pipe';

describe('NonDeletedPipe', () => {
  describe('transform', () => {
    it('should filter deleted items and read properties when transforming', () => {
      const subject = new NonDeletedPipe();
      expect(subject).toBeDefined();
      expect(subject.transform(undefined, undefined).length).toBe(0);

      const items = [];
      expect(subject.transform(items, undefined)).toEqual(items);

      items.push({ name: 'abc', isDeleted: true }, { name: 'def', isDeleted: false });
      expect(subject.transform(items, 'name').length).toBe(2);

      expect(subject.transform(items, undefined).length).toBe(1);
    });
  });

  describe('getPropertyValue', () => {
    it('should return undefined for missing item and empty property', () => {
      const subject = new NonDeletedPipe();
      expect(subject.getPropertyValue(undefined, '')).toBe(undefined);
    });
  });
});
