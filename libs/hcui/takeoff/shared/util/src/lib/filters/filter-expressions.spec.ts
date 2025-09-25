import { countFilterExpression, lengthFilterExpression } from './filter-expressions';

describe('filter-expressions', () => {
  describe('countFilterExpression', () => {
    it('returns expected expression for default operator', () => {
      const result = countFilterExpression(5 as any);
      expect(result).toEqual([
        [
          ['quantity', '=', 5],
          'and',
          ['measureType', '=', 'count'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyCount', '=', 5],
          'and',
          [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ]);
    });

    it('uses provided operator', () => {
      const result = countFilterExpression(10 as any, '>');
      expect(result[0][0]).toEqual(['quantity', '>', 10]);
      expect(result[2][0]).toEqual(['assemblyCount', '>', 10]);
    });

    it('handles between operator', () => {
      const result = countFilterExpression([2, 8] as any, 'between');
      expect(result).toEqual([
        [
          ['quantity', '>=', 2],
          'and',
          ['quantity', '<=', 8],
          'and',
          ['measureType', '=', 'count'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyCount', '>=', 2],
          'and',
          ['assemblyCount', '<=', 8],
          'and',
          [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ]);
    });
  });

  describe('lengthFilterExpression', () => {
    it('returns expected expression for default operator', () => {
      const result = lengthFilterExpression(3 as any);
      expect(result).toEqual([
        [
          ['quantity', '=', 3],
          'and',
          ['measureType', '=', 'length'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyLength', '=', 3],
          'and',
          [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ]);
    });

    it('uses provided operator', () => {
      const result = lengthFilterExpression(7 as any, '<');
      expect(result[0][0]).toEqual(['quantity', '<', 7]);
      expect(result[2][0]).toEqual(['assemblyLength', '<', 7]);
    });

    it('handles between operator', () => {
      const result = lengthFilterExpression([1, 4] as any, 'between');
      expect(result).toEqual([
        [
          ['quantity', '>=', 1],
          'and',
          ['quantity', '<=', 4],
          'and',
          ['measureType', '=', 'length'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyLength', '>=', 1],
          'and',
          ['assemblyLength', '<=', 4],
          'and',
          [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ]);
    });
  });
});
