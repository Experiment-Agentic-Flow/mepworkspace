import { SearchPipe } from './search.pipe';

describe('SearchPipe', () => {
  let subject: SearchPipe;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new SearchPipe();
  });

  describe('transform', () => {
    it('should return empty array when items is undefined', () => {
      const result = subject.transform(undefined, undefined, 0);

      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });

    it('should return empty array when items array is empty', () => {
      const items: any[] = [];

      const result = subject.transform(items, 'abc', 3, 'name');

      expect(result).toEqual([]);
    });

    it('should return original items reference unchanged when searchText is falsy', () => {
      const items = [{ name: 'abc' }];

      const result = subject.transform(items, '', 0);

      expect(result).toBe(items);
    });

    it('should return items unchanged when searchText is undefined', () => {
      const items = [{ name: 'abc' }, { name: 'def' }];

      const result = subject.transform(items, undefined, 0);

      expect(result).toBe(items);
    });

    it('should return items unchanged when searchText trimmed length is less than searchTextLength', () => {
      const items = [{ name: 'abc' }, { name: 'def' }];

      const result = subject.transform(items, ' ', 1);

      expect(result).toBe(items);
    });

    it('should return items unchanged when searchText length is below minimum threshold', () => {
      const items = [{ name: 'abc' }, { name: 'def' }];

      const result = subject.transform(items, 'ab', 3, 'name');

      expect(result).toBe(items);
    });

    it('should filter items by field when search text matches', () => {
      const items = [{ name: 'abc' }, { name: 'def' }];

      const result = subject.transform(items, 'abc', 3, 'name');

      expect(result.length).toBe(1);
      expect(result[0]).toBe(items[0]);
    });

    it('should return empty array when no items match the search text', () => {
      const items = [{ name: 'abc' }, { name: 'def' }];

      const result = subject.transform(items, 'xyz', 3, 'name');

      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });

    it('should perform case-insensitive search when filtering by field', () => {
      const items = [{ name: 'ABC' }, { name: 'def' }];

      const result = subject.transform(items, 'abc', 3, 'name');

      expect(result.length).toBe(1);
      expect(result[0]).toBe(items[0]);
    });

    it('should skip undefined items in the array when filtering', () => {
      const items: any[] = [{ name: 'abc' }, { name: 'def' }, undefined];

      const result = subject.transform(items, 'abc', 3, 'name');

      expect(result.length).toBe(1);
      expect(result[0]).toEqual({ name: 'abc' });
    });

    it('should search across multiple fields when multiple fields are provided', () => {
      const items = [
        { name: 'alpha', code: 'X01' },
        { name: 'beta', code: 'Y02' },
        { name: 'gamma', code: 'X03' },
      ];

      const result = subject.transform(items, 'X0', 2, 'name', 'code');

      expect(result.length).toBe(2);
      expect(result).toContain(items[0]);
      expect(result).toContain(items[2]);
    });

    it('should match items where field value contains the search text as substring', () => {
      const items = [{ name: 'foobar' }, { name: 'bar' }];

      const result = subject.transform(items, 'foo', 3, 'name');

      expect(result.length).toBe(1);
      expect(result[0]).toBe(items[0]);
    });
  });
});
