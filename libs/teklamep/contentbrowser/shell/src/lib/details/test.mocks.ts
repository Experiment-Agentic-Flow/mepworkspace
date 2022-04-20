/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AdditionalFilter, FilterProperties, FilterValueType } from '@hcworkspace/teklamep/contentbrowser/util';

export class DetailComponentMocks {
  static get mockedFilterProperties(): FilterProperties {
    const mockedFilterProperties: FilterProperties = {
      manufacturers: ['mockedManufacturer'],
      discipline: 'mockedDiscipline',
      componentGroup: 'mockedGroup',
      productType: 'mockedProductType',
      additionalFilters: [],
    };

    mockedFilterProperties.additionalFilters = DetailComponentMocks.getAdditionaFilters();
    return mockedFilterProperties;
  }

  static getAdditionaFilters() {
    return [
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
    ];
  }
}
