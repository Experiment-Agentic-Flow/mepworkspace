/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as SortingFunctions from './sorting-functions';

describe('SortingFunctions', () => {
  it('numericalSortingFunction', () => {
    const testArray = ['1 1/2"', 'DN1', 'Dn 1.2', '1 3/4 inchies', ' 7++', 'ab', '2 Dn '];
    const expectedArray = ['ab', 'DN1', 'Dn 1.2', '1 1/2"', '1 3/4 inchies', '2 Dn ', ' 7++'];

    const result = SortingFunctions.numericalSortingFunction(testArray);

    expect(result).toEqual(expectedArray);
  });

  it('numericalSortingFunction - numbers', () => {
    const testArray = [1, 4, 2, 6];
    const expectedArray = [1, 2, 4, 6];

    const result = SortingFunctions.numericalSortingFunction(testArray);

    expect(result).toEqual(expectedArray);
  });

  it('sortAlphabeticallyWithNumbersFunction', () => {
    const testArray = [
      'KTM 512 HF',
      'KTM 512 HF PN 16',
      'KTM 512 LF PN 25 DN65-125',
      'KTM 512 NF PN 25',
      'KTM 512 LF',
      'KTM 512 NF',
      'KTM 512 HF PN 25',
      'KTM 512 NF PN 16',
      'KTM 512 NF PN 25 DN65-125',
      'TA-FUSION-C DN32',
      'TA-FUSION-C DN32 22202-002150',
      'TA-FUSION-C DN125',
      'TA-FUSION-C DN100',
      'TA-FUSION-C DN50',
      'STAD LVK',
      'STAD LVK',
      'STAD PN25',
    ];
    const expectedArray = [
      'KTM 512 HF',
      'KTM 512 HF PN 16',
      'KTM 512 HF PN 25',
      'KTM 512 LF',
      'KTM 512 LF PN 25 DN65-125',
      'KTM 512 NF',
      'KTM 512 NF PN 16',
      'KTM 512 NF PN 25',
      'KTM 512 NF PN 25 DN65-125',
      'STAD LVK',
      'STAD LVK',
      'STAD PN25',
      'TA-FUSION-C DN32',
      'TA-FUSION-C DN32 22202-002150',
      'TA-FUSION-C DN50',
      'TA-FUSION-C DN100',
      'TA-FUSION-C DN125',
    ];

    const result = SortingFunctions.sortAlphabeticallyWithNumbersFunction(testArray);

    expect(result).toEqual(expectedArray);
  });
});
