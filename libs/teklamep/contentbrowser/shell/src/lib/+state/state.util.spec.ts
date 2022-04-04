/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { StateUtil } from './state.util';

describe('NavbarSelectorComponent', () => {
  it('findHeadingById', () => {
    const firstHeading = 'heading1';
    const firstId = 'id1';
    const secondHeading = 'heading2';
    const secondId = 'id2';
    const filterCategories: SearchFilterCategory[] = [
      {
        filterHeading: firstHeading,
        filterKey: 'key1',
        hasChildren: true,
        id: firstId,
        children: [
          {
            filterHeading: secondHeading,
            filterKey: 'key2',
            hasChildren: false,
            id: secondId,
          },
        ],
      },
    ];

    const headings = StateUtil.findHeadingById([firstId, secondId], filterCategories);

    expect(headings.length).toBeTruthy();
    expect(headings[0]).toEqual(firstHeading);
    expect(headings[1]).toEqual(secondHeading);
  });
});
