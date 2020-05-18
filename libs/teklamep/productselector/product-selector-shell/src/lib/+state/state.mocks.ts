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
            valveAngle: 45,
            branchAngle: 0,
            wheelDiameter: 35,
            kvs: 0,
            suitableForGases: false,
            suitableForLiquids: false,
            suitableForSteam: false,
            heightAboveAxis: 90,
            maximumPressureDifference: 0,
            maximumMediumTemperature: 0,
            minimumMediumTemperature: 0,
            pressureStage: 10,
            specification: 'TA-Therm, with measuring nipple',
            connectionType2: 9,
            diameter2: 26.9,
            diameter2Description: '3/4',
            length2: 31,
            externalLength2: 15,
            connectionType1: 9,
            diameter1: 26.9,
            diameter1Description: '3/4',
            length1: 31,
            externalLength1: 15,
            insulationThickness: 0,
            articleProviderName: 'IMI Hydronic Engineering',
            etimArticleClass: 'EC011516',
            gtin: '7318793784001',
            manufacturerArtNo: '52 720-820',
            manufacturerUrl: 'http://www.imi-hydronic.com',
            runner: 0,
            source: 0,
            subcategory: 'SKEW',
            type: 'Thermostatic regulating valve',
            language: 'EN-EN',
            productSeries: 'TA-Therm, with measuring nipple',
            normId: 0
          }
        }
      },
      binaries: {
        modelGeometryTrimBim: {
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
        icon: {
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
        displayValue: '22',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 80,
        type: 'mm',
        value: '80',
        displayValue: '80',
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

  static get warningValue() {
    return { name: 'warning', type: 'warning' };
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
        selectedDiameter: StateMocks.diameters[0].value,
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
        displayValue: '10',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 12,
        type: 'mm',
        value: '12',
        displayValue: '12',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 15.3,
        type: 'mm',
        value: '15.3',
        displayValue: '15.3',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 32.8,
        type: 'mm',
        value: '32.8',
        displayValue: '32.8',
        dictionary: [],
        disabled: false
      },
      {
        sortingValue: 65.5,
        type: 'mm',
        value: '65.5',
        displayValue: '65.5',
        dictionary: [],
        disabled: false
      }
    ];
  }
}
