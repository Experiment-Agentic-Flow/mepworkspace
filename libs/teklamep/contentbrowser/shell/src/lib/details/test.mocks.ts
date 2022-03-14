/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AdditionalFilter, FilterProperties, FilterValueType } from '@hcworkspace/teklamep/contentbrowser/util';

export const mockedFilterProperties: FilterProperties = {
  manufacturers: ['mockedManufacturer'],
  discipline: 'mockedDiscipline',
  componentGroup: 'mockedGroup',
  productType: 'mockedProductType',
  additionalFilters: [
    new AdditionalFilter(
      'additionalFilter',
      'additionalFilterProperty',
      { path: 'somePath', contributorName: null },
      FilterValueType.Standard,
      'someValue'
    ),
    new AdditionalFilter(
      'additionalFilter2',
      'additionalFilterProperty2',
      { path: 'somePath2', contributorName: null },
      FilterValueType.Standard,
      ['someValue1', 'someValue2']
    ),
  ],
};
