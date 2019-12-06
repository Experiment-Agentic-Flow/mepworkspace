/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ControlType,
  ConnectionType
} from '@contentselectorworkspacenew/ps/util';
import { Value } from '@contentselectorworkspacenew/shared/data-access-msds';

export class StateMocks {
  static get product() {
    return {
      category: 'BALANCINGVALVE',
      manufacturerId: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
      manufacturerName: '-',
      productLineId: '',
      id: 'product_id',
      name: '',
      diameter1Description: '12',
      diameter1DisplayingValue: '12 mm',
      diameter1: 12,
      diameter2Description: '10',
      diameter2DisplayingValue: '10 mm',
      diameter2: 10,
      valveAngle: NaN,
      portToPortLength: NaN,
      type: 'Pressure regulator, Inside thread 20-80 kPa',
      etim: '-',
      controlType: ControlType.Unknown,
      specification: '-',
      pressureStage: NaN,
      image: 'assets/no-image.png',
      maximumPressureDifference: NaN,
      minimumMediumTemperature: NaN,
      maximumMediumTemperature: NaN,
      gtin: '4021343326127',
      articleNumber: '124002A12',
      trimbimUrl: undefined,
      nominalVolumeFlowRate: 0,
      connectionType: ConnectionType.Flange,
      motorPower: 1.1,
      dischargeHead: 150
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
    return new Set<Value>([
      {
        sortingValue: 22,
        type: 'mm',
        value: '22',
        categories: new Set<string>(),
        manufacturers: new Set<string>(),
        disabled: false
      },
      {
        sortingValue: 80,
        type: 'mm',
        value: '80',
        categories: new Set<string>(),
        manufacturers: new Set<string>(),
        disabled: false
      }
    ]);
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
        selectedProduct: StateMocks.product
      },
      Filters: {
        categories: StateMocks.categories,
        manufacturers: [StateMocks.manufacturer],
        diameters: StateMocks.diameters,
        suggestions: StateMocks.suggestions,

        selectedCategory: StateMocks.categories[0],
        selectedManufacturers: StateMocks.selectedManufacturers,
        selectedDiameter: StateMocks.diameters[0],
        searchedWord: StateMocks.searchedWord
      },
      TrimbleId: {
        trimbleId: 'test_trimbleId'
      }
    };
  }

  static get diametersSet() {
    return new Set<Value>([
      {
        sortingValue: 10,
        type: 'mm',
        value: '10',
        categories: new Set<string>(),
        manufacturers: new Set<string>(),
        disabled: false
      },
      {
        sortingValue: 12,
        type: 'mm',
        value: '12',
        categories: new Set<string>(),
        manufacturers: new Set<string>(),
        disabled: false
      },
      {
        sortingValue: 15.3,
        type: 'mm',
        value: '15.3',
        categories: new Set<string>(),
        manufacturers: new Set<string>(),
        disabled: false
      },
      {
        sortingValue: 32.8,
        type: 'mm',
        value: '32.8',
        categories: new Set<string>(),
        manufacturers: new Set<string>(),
        disabled: false
      },
      {
        sortingValue: 65.5,
        type: 'mm',
        value: '65.5',
        categories: new Set<string>(),
        manufacturers: new Set<string>(),
        disabled: false
      }
    ]);
  }
}
