/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as SortingFunctions from './sorting-functions';

describe('SortingFunctions', () => {
  it('diametersSortingFunction', () => {
    const testArray = ['1 1/2"', 'DN1', 'Dn 1.2', '1 3/4 inchies', ' 7++', 'ab', '2 Dn '];
    const expectedArray = ['ab', 'DN1', 'Dn 1.2', '1 1/2"', '1 3/4 inchies', '2 Dn ', ' 7++'];

    const result = SortingFunctions.diametersSortingFunction(testArray);

    expect(result).toEqual(expectedArray);
  });
});
