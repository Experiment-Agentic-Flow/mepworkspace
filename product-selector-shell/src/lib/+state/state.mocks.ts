/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ControlType,
  ConnectionType
} from '@contentselectorworkspacenew/ps/util';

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
      productLineList: []
    };
  }

  static get categories() {
    return ['Balancing valve', 'Globe valve'];
  }

  static get diameters() {
    return [22, 80];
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
      Products: {
        products: [StateMocks.product],
        selectedProduct: StateMocks.product,

        error: StateMocks.errorValue
      },
      Filters: {
        categories: StateMocks.categories,
        manufacturers: [StateMocks.manufacturer],
        diameters: StateMocks.diameters,
        suggestions: StateMocks.suggestions,

        selectedCategory: StateMocks.categories[0],
        selectedManufacturers: StateMocks.selectedManufacturers,
        selectedDiameter: StateMocks.diameters[0],
        searchedWord: StateMocks.searchedWord,

        error: StateMocks.errorValue
      },
      TrimbleId: {
        trimbleId: 'test_trimbleId'
      }
    };
  }
}
