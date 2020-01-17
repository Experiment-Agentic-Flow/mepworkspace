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
      id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
      'attributeSets.catalogArticle.data.Diameter1': 26.9,
      'attributeSets.catalogArticle.data.Diameter1Description': '3/4\'\'',
      'item.data.category': 'VALVE',
      'item.data.manufacturer': '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
      'item.data.productLine': 'e1c23c32-0a5a-4d14-b5f9-7aec66c6c1ac'
    },
    {
      id: '4dd3db8a-416f-46d7-8103-4fdcc337b7d8',
      'attributeSets.catalogArticle.data.Diameter1': 26.9,
      'attributeSets.catalogArticle.data.Diameter1Description': '3/4\'\'',
      'item.data.category': 'VALVE',
      'item.data.manufacturer': '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
      'item.data.productLine': 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac'
    },
    {
      id: '1d72c1e8-a0b7-417c-b00d-2d81aa0d038c',
      'attributeSets.catalogArticle.data.Diameter1': 139.7,
      'attributeSets.catalogArticle.data.Diameter1Description': 'DN125',
      'item.data.category': 'BUTTERFLYVALVE',
      'item.data.manufacturer': 'c8b6a325-068e-4af4-a575-3afb21e71f38',
      'item.data.productLine': '9c3c50d6-d67a-4cfc-8fa5-2ccaa88ba3c0'
    },
    {
      id: '8796440f-88f8-4f29-b985-546833c33b50',
      'attributeSets.catalogArticle.data.Diameter1': 35,
      'attributeSets.catalogArticle.data.Diameter1Description': '35',
      'item.data.category': 'BALANCINGVALVE',
      'item.data.manufacturer': '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
      'item.data.productLine': 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac'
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
