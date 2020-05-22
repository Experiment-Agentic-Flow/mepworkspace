/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { stringEmpty } from '@hcworkspace/teklamep/productselector/util';
import { Value } from '@hcworkspace/teklamep/shared/data-access-msds';

export class FiltersComponentDataMocks {
  static get divElement() {
    return 'div';
  }

  static readonly mockedState = {
    Error: {
      error: null,
      warning: null
    },
    Filters: {
      categories: [],
      manufacturers: [],
      diameters: [],
      suggestions: [],

      selectedCategory: undefined,
      selectedManufacturers: [],
      selectedDiameter: undefined,
      searchedWord: undefined,

      showCategoriesLoadingScreen: false,
      showManufacturersLoadingScreen: false,
      showDiametersLoadingScreen: false,
      error: undefined,
      areFiltersDisabled: false
    },
    Products: {
      lastLoadedProducts: [],
      showProductListLoadingScreen: false,
      selectedProduct: null,
      editProduct: null,
      error: undefined,
      editTrimbleId: stringEmpty
    },
    TrimbleId: {
      trimbleId: stringEmpty
    }
  };

  static readonly editProduct = {
    category: 'BALANCINGVALVE',
    manufacturerId: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
    manufacturerName: '-',
    productLineId: '',
    id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
    name: '',
    diameter1Description: '12',
    diameter1DisplayingValue: '12 mm',
    diameter1: '12',
    diameter2Description: 'unknown',
    diameter2DisplayingValue: 'unknown',
    diameter2: 'unknown',
    valveAngle: 'unknown',
    portToPortLength: NaN,
    portToPortLengthDisplayingValue: 'unknown',
    type: 'Pressure regulator, Inside thread 20-80 kPa',
    etim: 'unknown',
    controlType: 'unknown',
    specification: 'unknown',
    pressureStage: 'unknown',
    image: 'assets/no-image.png',
    maximumPressureDifference: 'unknown',
    minimumMediumTemperature: 'unknown',
    maximumMediumTemperature: 'unknown',
    temperatureRange: 'unknown',
    gtin: '4021343326127',
    articleNumber: '124002A12',
    trimbimUrl: 'unknown',
    nominalVolumeFlowRate: 'unknown',
    connectionType: 'unknown',
    motorPower: 'unknown',
    dischargeHead: 'unknown'
  };

  static editProductWithAExistingDiameter = {
    ...FiltersComponentDataMocks.editProduct,
    diameter1Description: 'DN125',
    diameter1DisplayingValue: 'DN 125',
    diameter1: '139.7'
  };

  static readonly categories = [
    { id: 'BALANCINGVALVE', name: 'Balancing valve' },
    { id: 'BALLVALVE', name: 'Ball valve' },
    { id: 'VALVE', name: 'Globe valve' }
  ];

  static readonly categoriesFromStore = ['VALVE', 'BALANCINGVALVE', 'BALLVALVE'];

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

  static readonly diametersList: Value[] = [
    {
      sortingValue: 26.9,
      unit: 'Inches',
      value: `3/4''`,
      displayValue: `3/4''`,
      disabled: false,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 26.9,
      unit: 'Inches',
      value: `3/4''`,
      displayValue: `3/4''`,
      disabled: false,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 139.7,
      unit: 'DN',
      value: 'DN125',
      displayValue: 'DN125',
      disabled: true,
      dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
    },
    {
      sortingValue: 35,
      unit: 'Milimeter',
      value: '35',
      displayValue: '35',
      disabled: true,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 35,
      unit: 'Milimeter',
      value: '-',
      displayValue: '-',
      disabled: true,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: null,
      unit: null,
      value: null,
      displayValue: undefined,
      disabled: null,
      dictionary: null
    }
  ];
  static readonly currentDimaeter = {
    sortingValue: 139.7,
    unit: 'DN',
    value: 'DN125',
    displayValue: 'DN 125',
    disabled: true,
    dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
  };

  static readonly groupedDiameters = {
    store: {
      data: [
        {
          sortingValue: 26.9,
          unit: 'Inch',
          value: `3/4''`,
          displayValue: `3/4 in`,
          disabled: false,
          dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
        },
        {
          sortingValue: 139.7,
          unit: 'DN',
          value: 'DN125',
          displayValue: 'DN 125',
          disabled: false,
          dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
        }
      ],
      key: 'value'
    },
    group: [{ getter: 'type', desc: true }]
  };

  static get ungroupedDiameters() {
    return [
      {
        sortingValue: 26.9,
        unit: 'Inches',
        value: `3/4''`,
        displayValue: `3/4''`,
        disabled: false,
        dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
      },
      {
        sortingValue: 139.7,
        unit: 'DN',
        value: 'DN125',
        displayValue: 'DN125',
        disabled: false,
        dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
      }
    ];
  }

  static readonly disabledDiameters = [
    {
      sortingValue: 26.9,
      unit: 'Inches',
      value: `3/4''`,
      displayValue: `3/4''`,
      disabled: true,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 139.7,
      unit: 'DN',
      value: 'DN125',
      displayValue: 'DN125',
      disabled: true,
      dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
    }
  ];

  static readonly activeDiameterWithValveCategory = [
    {
      sortingValue: 26.9,
      unit: 'Inches',
      value: `3/4''`,
      displayValue: `3/4''`,
      disabled: false,
      dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
    },
    {
      sortingValue: 139.7,
      unit: 'DN',
      value: 'DN125',
      displayValue: 'DN125',
      disabled: true,
      dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
    }
  ];

  static readonly manufacturerNames = ['manufacturer_1', 'manufacturer_2'];

  static readonly diametersWithoutNullValues: Array<Value> = [
    {
      unit: 'DN',
      value: 'DN15',
      sortingValue: 12,
      dictionary: [{ category: 'PUMP', manufacturer: 'Wilo' }],
      displayValue: 'DN',
      disabled: false
    },
    {
      unit: 'Milimeters',
      value: '40',
      displayValue: 'Milimeters',
      sortingValue: 40,
      dictionary: [{ category: 'DOUBLEPUMP', manufacturer: 'Grundfos' }],
      disabled: true
    }
  ];

  static readonly searchInputs: Array<string> = ['test_search_input_1', 'test_search_input_2'];

  static readonly fieldMock = { click: () => {} };
}
