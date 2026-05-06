import { SearchPipe } from './search.pipe';

describe('SearchPipe', () => {
  let subject: SearchPipe;

  beforeEach(() => {
    subject = new SearchPipe();
  });

  describe('transform', () => {
    it('should return filtered items when search text matches', () => {
      expect(subject).toBeDefined();
      expect(subject.transform(undefined, undefined, 0).length).toBe(0);

      const items: any[] = [];
      expect(subject.transform(items, undefined, 0)).toBe(items);
      expect(subject.transform(items, ' ', 1)).toBe(items);

      items.push({ name: 'abc' }, { name: 'def' });
      expect(subject.transform(items, 'abc', 3, 'name').length).toBe(1);

      items.push(undefined);
      expect(subject.transform(items, 'abc', 3, 'name').length).toBe(1);
    });
  });
});
