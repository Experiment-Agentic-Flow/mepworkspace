import { buildElementIdAliasMap, remapElementIdArray } from './element-id-remap.helpers';

describe('element-id-remap.helpers', () => {
  describe('buildElementIdAliasMap', () => {
    it('builds an old->new lookup from aliases', () => {
      const map = buildElementIdAliasMap([
        { from: 'a', to: 'A' },
        { from: 'b', to: 'B' },
      ]);

      expect(map.get('a')).toBe('A');
      expect(map.get('b')).toBe('B');
      expect(map.size).toBe(2);
    });

    it('returns an empty map for no aliases', () => {
      expect(buildElementIdAliasMap([]).size).toBe(0);
    });
  });

  describe('remapElementIdArray', () => {
    const aliasMap = new Map([
      ['old-1', 'new-1'],
      ['old-2', 'new-2'],
    ]);

    it('re-keys ids that appear in the alias map and leaves the rest', () => {
      expect(remapElementIdArray(['old-1', 'keep', 'old-2'], aliasMap)).toEqual(['new-1', 'keep', 'new-2']);
    });

    it('returns the SAME array reference when nothing matched', () => {
      const ids = ['keep-a', 'keep-b'];
      expect(remapElementIdArray(ids, aliasMap)).toBe(ids);
    });

    it('returns a new array when at least one id matched', () => {
      const ids = ['old-1', 'keep'];
      const result = remapElementIdArray(ids, aliasMap);
      expect(result).not.toBe(ids);
      expect(result).toEqual(['new-1', 'keep']);
    });

    it('handles an empty array (same reference)', () => {
      const ids: string[] = [];
      expect(remapElementIdArray(ids, aliasMap)).toBe(ids);
    });
  });
});
