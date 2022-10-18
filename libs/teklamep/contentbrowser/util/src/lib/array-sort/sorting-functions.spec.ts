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

  [
    {
      testArray: [undefined, '', null, 'KTM 512 HF'],
      expectedArray: ['KTM 512 HF'],
    },
    {
      testArray: [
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
      ],
      expectedArray: [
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
      ],
    },
    {
      testArray: [
        'CronoLine-IL',
        'MAGNA1N',
        'CronoLine-IL-E',
        'CRE 1-4',
        'Magna3',
        'MAGNA1',
        'Stratos PICO-Z',
        'Magna1',
        'Stratos GIGA',
        'MAGNA3',
        'MAGNA3N',
        'Star-Z NOVA',
        'Stratos',
        'ALPHA2',
        'Stratos PICO',
        'MAGNA UPE',
      ],
      expectedArray: [
        'ALPHA2',
        'CRE 1-4',
        'CronoLine-IL',
        'CronoLine-IL-E',
        'MAGNA UPE',
        'Magna1',
        'MAGNA1',
        'MAGNA1N',
        'MAGNA3',
        'Magna3',
        'MAGNA3N',
        'Star-Z NOVA',
        'Stratos',
        'Stratos GIGA',
        'Stratos PICO',
        'Stratos PICO-Z',
      ],
    },
  ].forEach((args) => {
    it('sortAlphabeticallyWithNumbersFunction', () => {
      const result = SortingFunctions.sortAlphabeticallyWithNumbersFunction(args.testArray);

      expect(result).toEqual(args.expectedArray);
    });
  });
});
