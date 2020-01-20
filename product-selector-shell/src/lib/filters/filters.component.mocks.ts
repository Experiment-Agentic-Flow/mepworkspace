/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

export class FiltersComponentDataMocks {
  static readonly categories = [
    { id: 'BALANCINGVALVE', name: 'Balancing valve' },
    { id: 'BALLVALVE', name: 'Ball valve' },
    { id: 'VALVE', name: 'Globe valve' }
  ];

  static readonly categoriesFromStore = [
    'VALVE',
    'BALANCINGVALVE',
    'BALLVALVE'
  ];

  static get divElement() {
    return 'div';
  }

  static readonly manufacturers = [
    {
      id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
      name: 'Danfoss',
      productLineList: [
        {
          id: '18c3912b-e437-41d2-8566-5e6d654ee1df',
          name: 'Danfoss',
          manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
        }
      ],
      categories: new Set<string>(['VALVE', 'BALLVALVE']),
      disabled: false
    },
    {
      id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
      name: 'IMI Hydronic Engineering',
      productLineList: [
        {
          id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
          name: 'IMI Hydronic Engineering',
          manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
        }
      ],
      categories: new Set<string>(['BALANCINGVALVE']),
      disabled: false
    }
  ];

  static readonly queryDiameters = [
    {
      sortingValue: 26.9,
      type: 'Inches',
      value: '3/4\'\'',
      disabled: false,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 26.9,
      type: 'Inches',
      value: '3/4\'\'',
      disabled: false,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 139.7,
      type: 'DN',
      value: 'DN125',
      disabled: true,
      dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
    },
    {
      sortingValue: 35,
      type: 'Milimeter',
      value: '35',
      disabled: true,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 35,
      type: 'Milimeter',
      value: '-',
      disabled: true,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: null,
      type: null,
      value: null,
      disabled: null,
      dictionary: null
    }
  ];

  static readonly groupedDiameters = new DataSource({
    store: new ArrayStore({
      data: [
        {
          sortingValue: 26.9,
          type: 'Inches',
          value: '3/4\'\''
        },
        {
          sortingValue: 139.7,
          type: 'DN',
          value: 'DN125'
        },
        {
          sortingValue: 35,
          type: 'Milimeters',
          value: '35'
        }
      ],
      key: 'value'
    }),
    group: [{ getter: 'type', desc: true }]
  });

  static readonly disabledDiameters = [
    {
      sortingValue: 26.9,
      type: 'Inches',
      value: '3/4\'\'',
      disabled: true,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 139.7,
      type: 'DN',
      value: 'DN125',
      disabled: true,
      dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
    }
  ];

  static readonly activeDiameters = [
    {
      sortingValue: 26.9,
      type: 'Inches',
      value: '3/4\'\'',
      disabled: false,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 139.7,
      type: 'DN',
      value: 'DN125',
      disabled: false,
      dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
    }
  ];

  static readonly activeDiameterWithValveCategory = [
    {
      sortingValue: 26.9,
      type: 'Inches',
      value: '3/4\'\'',
      disabled: false,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 139.7,
      type: 'DN',
      value: 'DN125',
      disabled: true,
      dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
    }
  ];
}
