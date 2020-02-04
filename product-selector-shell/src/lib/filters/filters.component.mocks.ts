/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { stringEmpty } from '@contentselectorworkspacenew/ps/util';
import { Value } from '@contentselectorworkspacenew/shared/data-access-msds';

export class FiltersComponentDataMocks {
  static get divElement() {
    return 'div';
  }

  static readonly mockedState = {
    Error: {
      error: null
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
      error: undefined
    },
    Products: {
      lastLoadedProducts: [],
      showProductListLoadingScreen: false,
      selectedProduct: null,
      editProductQueryResult: null,
      error: undefined,
      editTrimbleId: stringEmpty
    },
    TrimbleId: {
      trimbleId: stringEmpty
    }
  };

  static get productQueryResultWithCorrectDiameter() {
    return {
      id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
      attributeSets: {
        item: {
          metadata: {
            typeName: 'StabiComponent',
            typeVersion: '1.0',
            version: 1,
            creationTime: '2019-06-04T13:39:33Z',
            lastModifiedTime: '2019-06-04T13:39:33Z',
            state: 'Valid'
          },
          data: {
            name: 'Thermostatic regulating valveTA',
            manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
            productLine: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
            sheet: 'e07f56da-ebfe-4aef-9b7e-6821006e2b9f',
            usage: 'Piping',
            category: 'VALVE',
            subcategory: 'SKEW'
          }
        },
        catalogArticle: {
          data: {
            ValveAngle: 45,
            BranchAngle: 0,
            WheelDiameter: 35,
            KVS: 0,
            SuitableForGases: false,
            SuitableForLiquids: false,
            SuitableForSteam: false,
            HeightAboveAxis: 90,
            MaximumPressureDifference: 0,
            MaximumMediumTemperature: 0,
            MinimumMediumTemperature: 0,
            PressureStage: 10,
            Specification: 'TA-Therm, with measuring nipple',
            ConnectionType2: 9,
            Diameter2: 26.9,
            Diameter2Description: '3/4',
            Length2: 31,
            ExternalLength2: 15,
            ConnectionType1: 9,
            Diameter1: 26.9,
            Diameter1Description: 'DN125',
            Length1: 31,
            ExternalLength1: 15,
            InsulationThickness: 0,
            ArticleProviderName: 'IMI Hydronic Engineering',
            ETIMArticleClass: 'EC011516',
            GTIN: '7318793784001',
            ManufacturerArtNo: '52 720-820',
            ManufacturerUrl: 'http://www.imi-hydronic.com',
            Runner: 0,
            Source: 0,
            Subcategory: 'SKEW',
            Type: 'Thermostatic regulating valve',
            Language: 'EN-EN',
            ProductSeries: 'TA-Therm, with measuring nipple',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'd70c1e78-9153-4419-bff1-4ce6f7829e88_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim',
          etag: '1569585273'
        },
        Icon: {
          type: 'Icon image',
          description: 'Icon usually used in front-ends',
          fileName: 'd70c1e78-9153-4419-bff1-4ce6f7829e88_Icon.png',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
          etag: '1569585273'
        }
      }
    };
  }

  static get productQueryResult() {
    return {
      id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
      attributeSets: {
        item: {
          metadata: {
            typeName: 'StabiComponent',
            typeVersion: '1.0',
            version: 1,
            creationTime: '2019-06-04T13:39:33Z',
            lastModifiedTime: '2019-06-04T13:39:33Z',
            state: 'Valid'
          },
          data: {
            name: 'Thermostatic regulating valveTA',
            manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
            productLine: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
            sheet: 'e07f56da-ebfe-4aef-9b7e-6821006e2b9f',
            usage: 'Piping',
            category: 'VALVE',
            subcategory: 'SKEW'
          }
        },
        catalogArticle: {
          data: {
            ValveAngle: 45,
            BranchAngle: 0,
            WheelDiameter: 35,
            KVS: 0,
            SuitableForGases: false,
            SuitableForLiquids: false,
            SuitableForSteam: false,
            HeightAboveAxis: 90,
            MaximumPressureDifference: 0,
            MaximumMediumTemperature: 0,
            MinimumMediumTemperature: 0,
            PressureStage: 10,
            Specification: 'TA-Therm, with measuring nipple',
            ConnectionType2: 9,
            Diameter2: 26.9,
            Diameter2Description: '3/4',
            Length2: 31,
            ExternalLength2: 15,
            ConnectionType1: 9,
            Diameter1: 26.9,
            Diameter1Description: '3/4',
            Length1: 31,
            ExternalLength1: 15,
            InsulationThickness: 0,
            ArticleProviderName: 'IMI Hydronic Engineering',
            ETIMArticleClass: 'EC011516',
            GTIN: '7318793784001',
            ManufacturerArtNo: '52 720-820',
            ManufacturerUrl: 'http://www.imi-hydronic.com',
            Runner: 0,
            Source: 0,
            Subcategory: 'SKEW',
            Type: 'Thermostatic regulating valve',
            Language: 'EN-EN',
            ProductSeries: 'TA-Therm, with measuring nipple',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'd70c1e78-9153-4419-bff1-4ce6f7829e88_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim',
          etag: '1569585273'
        },
        Icon: {
          type: 'Icon image',
          description: 'Icon usually used in front-ends',
          fileName: 'd70c1e78-9153-4419-bff1-4ce6f7829e88_Icon.png',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
          etag: '1569585273'
        }
      }
    };
  }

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

  static readonly categoriesFromStore = [
    'VALVE',
    'BALANCINGVALVE',
    'BALLVALVE'
  ];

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
  static readonly currentDimaeter = {
    sortingValue: 139.7,
    type: 'DN',
    value: 'DN 125',
    disabled: true,
    dictionary: [{ category: 'BALANCINGVALVE', manufacturer: 'Spirax' }]
  };

  static readonly groupedDiameters = {
    store: {
      data: [
        {
          sortingValue: 26.9,
          type: 'Inch',
          value: '3/4 in',
          disabled: false,
          dictionary: [{ category: 'VALVE', manufacturer: 'Belimo' }]
        },
        {
          sortingValue: 139.7,
          type: 'DN',
          value: 'DN 125',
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
  }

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
