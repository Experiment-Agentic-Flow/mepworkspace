/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';
import { sortObjectsArrayByProperties, findArrayInAnotherArray, compareSplitWords } from './array-helper';
const propertiesArray = [
  {
    category: 'BUTTERFLYVALVE',
    manufacturer: 'c8b6a325-068e-4af4-a575-3afb21e71f38'
  },
  {
    category: 'NONRETURNVALVE',
    manufacturer: 'e2222a8c-df4f-4882-a42a-264e0e3d1e50'
  },
  {
    category: 'VALVE',
    manufacturer: 'e2222a8c-df4f-4882-a42a-264e0e3d1e50'
  },
  {
    category: 'BALANCINGVALVE',
    manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
  }
];

const propertiesArrayACommonValues = [
  {
    category: 'VALVE',
    manufacturer: 'e2222a8c-df4f-4882-a42a-264e0e3d1e50'
  },
  {
    category: 'VALVE',
    manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
  }
];

const expectResultFindArrayInAnotherArrayMethod = [
  {
    category: 'VALVE',
    manufacturer: 'e2222a8c-df4f-4882-a42a-264e0e3d1e50'
  }
];

const validArryToSort = [{ categoy: 'Valve' }, { categoy: 'global Valve' }, { categoy: 'Ball Valve' }];

const validSortedArray = [{ categoy: 'Ball Valve' }, { categoy: 'global Valve' }, { categoy: 'Valve' }];

const invalidArrayToSort = [{ categoy: 'Valve' }, { categoy: undefined }, { categoy: 'global Valve' }];

const invalidSortedArray = [{ categoy: 'Valve' }, { categoy: undefined }, { categoy: 'global Valve' }];

const arrayToSortWithTwoProp = [
  { diameter: 5, category: 'globale Valve' },
  { diameter: 5, category: 'Ball valve' },
  { diameter: 5, category: 'Ball valve' },
  { diameter: 2, category: 'Test valve' },
  { diameter: 2, category: 'valve' },
  { diameter: 1, category: 'Test valve ' }
];

const sortedArrayTwoPropAsc = [
  { diameter: 1, category: 'Test valve ' },
  { diameter: 2, category: 'Test valve' },
  { diameter: 2, category: 'valve' },
  { diameter: 5, category: 'Ball valve' },
  { diameter: 5, category: 'Ball valve' },
  { diameter: 5, category: 'globale Valve' }
];

const sortedDescArrayWithTwoElem = [{ diameter: 2, category: 'Test valve' }, { diameter: 2, category: 'ball valve' }];

const sortedAscArrayWithTwoElem = [{ diameter: 2, category: 'ball valve' }, { diameter: 2, category: 'Test valve' }];

describe('Array helper', () => {
  using
    .cases(
      [[], [], []],
      [undefined, undefined, []],
      [[{ prop: 1 }, { prop: 2 }, { prop: 3 }, { prop: 4 }], [{ prop: 2 }, { prop: 6 }], [{ prop: 2 }]],
      [propertiesArray, propertiesArrayACommonValues, expectResultFindArrayInAnotherArrayMethod]
    )
    .it('findArrayInAnotherArray', (firstInputArray, secondInputArray, expectedArray) => {
      expect(findArrayInAnotherArray(firstInputArray, secondInputArray)).toEqual(expectedArray);
    });

  using
    .cases(
      [
        [{ diameter: 5 }, { diameter: 2 }, { diameter: 5 }, { diameter: 1 }],
        'diameter',
        [{ diameter: 1 }, { diameter: 2 }, { diameter: 5 }, { diameter: 5 }]
      ],
      [
        [{ diameter: 5 }, { diameter: 2 }, { diameter: 5 }, { diameter: 1 }],
        'diameterPropNotExist',
        [{ diameter: 5 }, { diameter: 2 }, { diameter: 5 }, { diameter: 1 }]
      ],
      [[{ diameter: 5 }, { diameter: 2 }], undefined, [{ diameter: 5 }, { diameter: 2 }]],
      [validArryToSort, 'categoy', validSortedArray],
      [
        [{ categoy: 'Valve' }, { categoy: 2 }, { categoy: 'global Valve' }],
        'categoy',
        [{ categoy: 'Valve' }, { categoy: 2 }, { categoy: 'global Valve' }]
      ],
      [invalidArrayToSort, 'categoy', invalidSortedArray]
    )
    .it(
      'sortObjectsArrayByProperties - without set optional parameter',
      (inputArray, inputFirstSortProperty, expectedArray) => {
        expect(sortObjectsArrayByProperties(inputArray, inputFirstSortProperty)).toEqual(expectedArray);
      }
    );

  using
    .cases(
      [
        [{ diameter: 5 }, { diameter: 2 }, { diameter: 5 }, { diameter: 1 }],
        'diameter',
        '',
        true,
        [{ diameter: 5 }, { diameter: 5 }, { diameter: 2 }, { diameter: 1 }]
      ],
      [arrayToSortWithTwoProp, 'diameter', 'category', false, sortedArrayTwoPropAsc],
      [sortedDescArrayWithTwoElem, 'diameter', 'category', true, sortedDescArrayWithTwoElem],
      [sortedAscArrayWithTwoElem, 'diameter', 'category', true, sortedDescArrayWithTwoElem],
      [
        [{ diameter: 2, category: 'Test valve' }, { diameter: 2, category: 'ball valve' }],
        'diameter',
        'category',
        false,
        [{ diameter: 2, category: 'ball valve' }, { diameter: 2, category: 'Test valve' }]
      ]
    )
    .it(
      'sortObjectsArrayByProperties - set optional parameter',
      (inputArray, inputFirstSortProperty, inputSecondSortProperty, descSort, expectedArray) => {
        expect(
          sortObjectsArrayByProperties(inputArray, inputFirstSortProperty, inputSecondSortProperty, descSort)
        ).toEqual(expectedArray);
      }
    );

  using
    .cases(
      [['Condensation', 'pressure', '2'], ['condensation', 'pressure', '11'], -1],
      [['Condensation', 'pressure', '2'], ['condensation', 'pressure', '11'], -1],
      [['condensation', 'pressure', '2'], ['Condensation', 'pressure', '22'], -1],
      [['condensation', 'pressure', '2'], ['Condensation', 'pressure', '22'], -1],
      [['condensation', 'pressure', '2'], ['condensation', 'pressure', '1'], 1],
      [['condensation', 'pressure', '2'], ['Condensation', 'pressure', '1'], 1],
      [['Condensation', 'pressure', '2'], ['coMdensation', 'pressure', '11'], 1],
      [['Condensation', 'pressure', '2'], ['coMdensation', 'pressure', '22'], 1],
      [['Condensation', 'pressure', '2'], ['condensation', 'prIssure', '11'], -1],
      [['Condensation', 'pressure', '2'], ['condensation', 'prIssure', '22'], -1],
      [['Condensation', 'pressure', '2'], ['condensation', 'pressure', '2', '33'], -1],
      [['Condensation', 'pressure', '2', '33'], ['condensation', 'pressure', '2'], 1],
      [['Cool', 'water', '2'], ['Cool', 'water'], 1],
      [['Cool', 'water'], ['Cool', 'water', '2'], -1]
    )
    .it('test comparer', (firstArray, secondArray, expectedResult) => {
      expect(compareSplitWords(firstArray, secondArray)).toEqual(expectedResult);
    });
});
