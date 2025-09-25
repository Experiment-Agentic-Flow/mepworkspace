import { countFilterExpression, lengthFilterExpression } from './filter-expressions';

describe('filter-expressions', () => {
  describe('countFilterExpression', () => {
    [
      {
        filterValue: '10',
        selectedFilterOperation: null,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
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
          [['assemblyCount', '=', '10'], 'and', [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: '10',
        selectedFilterOperation: undefined,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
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
          [['assemblyCount', '=', '10'], 'and', [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: ['10', '20'],
        selectedFilterOperation: 'between',
        expectedQuery: [
          [
            ['quantity', '>=', '10'],
            'and',
            ['quantity', '<=', '20'],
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
            ['assemblyCount', '>=', '10'],
            'and',
            ['assemblyCount', '<=', '20'],
            'and',
            [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
          ],
        ],
      },
    ].forEach((testCase) => {
      it('should return the correct query', () => {
        const result = countFilterExpression(testCase.filterValue, testCase.selectedFilterOperation);

        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });

  describe('lengthFilterExpression', () => {
    [
      {
        filterValue: '10',
        selectedFilterOperation: null,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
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
          [['assemblyLength', '=', '10'], 'and', [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: '10',
        selectedFilterOperation: undefined,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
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
          [['assemblyLength', '=', '10'], 'and', [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: ['10', '20'],
        selectedFilterOperation: 'between',
        expectedQuery: [
          [
            ['quantity', '>=', '10'],
            'and',
            ['quantity', '<=', '20'],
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
            ['assemblyLength', '>=', '10'],
            'and',
            ['assemblyLength', '<=', '20'],
            'and',
            [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
          ],
        ],
      },
    ].forEach((testCase) => {
      it('should return the correct query', () => {
        const result = lengthFilterExpression(testCase.filterValue, testCase.selectedFilterOperation);

        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });
});
