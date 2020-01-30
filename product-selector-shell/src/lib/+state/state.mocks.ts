/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ControlType,
  ConnectionType,
  Product
} from '@contentselectorworkspacenew/ps/util';

export class StateMocks {
  static get product(): Product {
    return {
      category: 'BALANCINGVALVE',
      manufacturerId: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
      manufacturerName: '-',
      productLineId: '',
      id: 'product_id',
      name: '',
      diameter1Description: '12',
      diameter1DisplayingValue: '12 mm',
      diameter1: '12',
      diameter2Description: '10',
      diameter2DisplayingValue: '10 mm',
      diameter2: '10',
      valveAngle: 'unknown',
      portToPortLength: NaN,
      portToPortLengthDisplayingValue: '-',
      type: 'Pressure regulator, Inside thread 20-80 kPa',
      etim: '-',
      controlType: ControlType.Unknown.toString(),
      specification: '-',
      pressureStage: 'unknown',
      image: 'assets/no-image.png',
      maximumPressureDifference: 'unknown',
      minimumMediumTemperature: '-',
      maximumMediumTemperature: '-',
      temperatureRange: '-',
      gtin: '4021343326127',
      articleNumber: '124002A12',
      trimbimUrl: undefined,
      nominalVolumeFlowRate: '0',
      connectionType: ConnectionType.Flange.toString(),
      motorPower: '1.1',
      dischargeHead: '150'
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
          metadata: {
            typeName: 'CatalogValveGlobeSkew',
            typeVersion: '1.0',
            version: 1,
            creationTime: '2019-06-04T13:39:33Z',
            lastModifiedTime: '2019-06-04T13:39:33Z',
            state: 'Valid'
          },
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

  static get manufacturer() {
    return {
      id: 'manufacturer_id',
      name: 'manufacturer_name',
      productLineList: [],
      categories: new Set<string>(),
      disabled: false
    };
  }

  static get categories() {
    return ['Balancing valve', 'Globe valve'];
  }

  static get diameters() {
    return [
      {
        sortingValue: 22,
        type: 'mm',
        value: '22',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 80,
        type: 'mm',
        value: '80',
        dictionary: [],
        disabled: true
      }
    ];
  }

  static get suggestions() {
    return ['Belimo'];
  }

  static get selectedManufacturers() {
    return ['Belimo', 'Danfoss'];
  }

  static get searchedWord() {
    return 'searched_word';
  }

  static get errorValue() {
    return 'error';
  }

  static get storeState() {
    return {
      Error: {
        error: StateMocks.errorValue
      },
      Products: {
        lastLoadedProducts: [StateMocks.product],
        selectedProduct: StateMocks.product,
        editProduct: StateMocks.product
      },
      Filters: {
        categories: StateMocks.categories,
        manufacturers: [StateMocks.manufacturer],
        diameters: StateMocks.diameters,
        suggestions: StateMocks.suggestions,

        selectedCategory: StateMocks.categories[0],
        selectedManufacturers: StateMocks.selectedManufacturers,
        selectedDiameter: StateMocks.diameters[0].sortingValue,
        searchedWord: StateMocks.searchedWord
      },
      TrimbleId: {
        trimbleId: 'test_trimbleId'
      }
    };
  }

  static get diametersSet() {
    return [
      {
        sortingValue: 10,
        type: 'mm',
        value: '10',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 12,
        type: 'mm',
        value: '12',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 15.3,
        type: 'mm',
        value: '15.3',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 32.8,
        type: 'mm',
        value: '32.8',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 65.5,
        type: 'mm',
        value: '65.5',
        dictionary: [],
        disabled: false
      }
    ];
  }
}
