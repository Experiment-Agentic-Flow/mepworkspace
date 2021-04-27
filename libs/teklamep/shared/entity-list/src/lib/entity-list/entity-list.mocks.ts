/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Product, inchesDataBaseExtension } from '@hcworkspace/teklamep/productselector/util';

export class EntityListMocks {
  private static get type() {
    return 'Thermostatic regulating valve';
  }

  private static get type2() {
    return 'Pressure regulator, Inside thread 20-80 kPa';
  }

  private static get manufacturerId() {
    return '7c7b6415-eb1b-47f4-8bda-a2616e64de56';
  }

  private static get manufacturerId2() {
    return 'ba72fe46-6b27-476b-a602-0880f9a4f501';
  }

  private static get manufacturerId3() {
    return '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99';
  }

  private static get manufacturerName() {
    return 'IMI Hydronic Engineering';
  }

  private static get productId() {
    return 'd70c1e78-9153-4419-bff1-4ce6f7829e88';
  }

  private static get productId2() {
    return '34e842a2-ff96-42f1-a06d-e6a366b6e89e';
  }

  private static get productLineId() {
    return 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac';
  }

  private static get imageUrl() {
    return 'https://topaz-stg.mepdevops.com/v1.0/binaries/36012540-4e4a-4740-a208-a1d884b7b2dc/icon';
  }

  private static get noImageUrl() {
    return 'assets/no-image.png';
  }

  private static get categories() {
    return ['VALVE, BALANCINGVALVE'];
  }

  private static get temperatureRange() {
    return '0 °C - 0 °C';
  }

  private static get articleNumber() {
    return '52 720-820';
  }

  private static get trimbimUrl() {
    return 'https://topaz-stg.mepdevops.com/v1.0/binaries/36012540-4e4a-4740-a208-a1d884b7b2dc/modelGeometryTrimBim';
  }

  static get componentResults() {
    return this.ballancingValve;
  }

  static get componentWithDataNode() {
    return {
      data: [this.ballancingValve],
      pageToken: true,
    };
  }
  static get componentResultsWithValidCategory() {
    return {
      ...this.ballancingValve,
      attributeSets: {
        ...this.ballancingValve.attributeSets,
        item: {
          ...this.ballancingValve.attributeSets.item,
          data: {
            ...this.ballancingValve.attributeSets.item.data,
            category: 'PUMP',
          },
        },
      },
    };
  }
  static get componentResultWithNullManufacturerId() {
    return {
      ...this.ballancingValve,
      attributeSets: {
        ...this.ballancingValve.attributeSets,
        item: {
          ...this.ballancingValve.attributeSets.item,
          data: {
            ...this.ballancingValve.attributeSets.item.data,
            category: 'PUMP',
            manufacturer: null,
          },
        },
      },
    };
  }

  static get parsedValve() {
    return {
      category: 'VALVE',
      type: this.type,
      manufacturerId: this.manufacturerId,
      manufacturerName: this.manufacturerName,
      productLineId: '',
      id: this.productId,
      name: '',
      diameter1Description: '3/4',
      diameter1DisplayingValue: '3/4 mm',
      diameter1: '26.9',
      diameter2Description: '3/4',
      diameter2DisplayingValue: '3/4 mm',
      diameter2: '26.9',
      valveAngle: '45',
      pressureStage: 'PN 10',
      image: this.imageUrl,
      maximumPressureDifference: '0 bar',
      minimumMediumTemperature: '0 °C',
      maximumMediumTemperature: '0 °C',
      temperatureRange: this.temperatureRange,
      articleNumber: this.articleNumber,
      gtin: '7318793784001',
      trimbimUrl: this.trimbimUrl,
      specification: 'TA-Therm, with measuring nipple',
      etim: 'EC011516',
      controlType: 'unknown',
      portToPortLength: 92,
      portToPortLengthDisplayingValue: '92 mm',
      nominalVolumeFlowRate: 'unknown',
      connectionType: 'InsideThread',
      motorPower: 'unknown',
      dischargeHead: 'unknown',
    };
  }

  static get parsedProduct() {
    return {
      category: 'PUMP',
      type: this.type2,
      manufacturerId: this.manufacturerId2,
      productLineId: '',
      id: this.productId2,
      name: '',
      diameter2Description: 'unknown',
      diameter2DisplayingValue: 'unknown',
      diameter2: 'unknown',
      minimumMediumTemperature: 'unknown',
      maximumMediumTemperature: 'unknown',
      temperatureRange: 'unknown',
      articleNumber: '124002A12',
      gtin: '4021343326127',
      trimbimUrl: 'unknown',
      specification: 'unknown',
      etim: 'unknown',
      controlType: 'unknown',
      portToPortLength: NaN,
      portToPortLengthDisplayingValue: 'unknown',
      nominalVolumeFlowRate: 'unknown',
      connectionType: 'unknown',
      motorPower: 'unknown',
      dischargeHead: 'unknown',
      manufacturerName: '-',
      diameter1Description: '12',
      diameter1DisplayingValue: '12 mm',
      diameter1: '12',
      valveAngle: 'unknown',
      pressureStage: 'unknown',
      image: this.noImageUrl,
      maximumPressureDifference: 'unknown',
    };
  }

  static get filterStoreMockWithNullSelectedDiameter() {
    return {
      selectedCategory: undefined,
      categories: this.categories,
      selectedManufacturers: [],
      selectedDiameter: undefined,
      searchedWord: '',
    };
  }

  static get filterStoreMockWithNullSelectedCategory() {
    return {
      selectedCategory: undefined,
      categories: this.categories,
      selectedManufacturers: [],
      selectedDiameter: 12,
      searchedWord: '',
    };
  }

  static get filterStoreMockWithSelectedCategory() {
    return {
      selectedCategory: 'VALVE',
      categories: this.categories,
      selectedManufacturers: [],
      selectedDiameter: 12,
      searchedWord: '',
    };
  }

  static get manufacturersList() {
    return [
      {
        id: this.manufacturerId3,
        name: 'Danfoss',
        productLineList: [
          {
            id: '18c3912b-e437-41d2-8566-5e6d654ee1df',
            name: 'Danfoss',
            manufacturerId: this.manufacturerId3,
          },
        ],
      },
      {
        id: this.manufacturerId,
        name: this.manufacturerName,
        productLineList: [
          {
            id: this.productLineId,
            name: this.manufacturerName,
            manufacturerId: this.manufacturerId,
          },
        ],
      },
    ];
  }

  static get expectedResultForComponentResultsWithData() {
    return new Array<Product>({
      category: 'BALANCINGVALVE',
      manufacturerId: this.manufacturerId2,
      manufacturerName: '-',
      productLineId: '',
      id: this.productId2,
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
      type: this.type2,
      etim: 'unknown',
      controlType: 'unknown',
      specification: 'unknown',
      pressureStage: 'unknown',
      image: this.noImageUrl,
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
      dischargeHead: 'unknown',
    });
  }

  static get manufacturerQueryResult() {
    return [
      {
        id: this.productId,
        attributeSets: {
          item: {
            data: {
              name: `Thermostatic regulating valveTA-Therm, with measuring nipple 3/4${inchesDataBaseExtension}-3/4${inchesDataBaseExtension}`,
              manufacturer: this.manufacturerId3,
              productLine: this.productLineId,
              sheet: 'e07f56da-ebfe-4aef-9b7e-6821006e2b9f',
              category: 'VALVE',
            },
          },
          catalogArticle: {
            data: {
              valveAngle: 45,
              maximumPressureDifference: 0,
              maximumMediumTemperature: 0,
              minimumMediumTemperature: 0,
              pressureStage: 10,
              diameter1: 26.9,
              diameter1Description: `3/4${inchesDataBaseExtension}`,
              articleProviderName: this.manufacturerName,
              gtin: '7318793784001',
              manufacturerArtNo: this.articleNumber,
              manufacturerUrl: 'http://www.imi-hydronic.com',
              type: this.type,
              specification: 'BPV',
              etimArticleClass: 'EC011490',
              length1: 10,
              length2: NaN,
              externalLength1: 25,
              externalLength2: 35,
            },
          },
        },
        binaries: {
          modelGeometryTrimBim: {
            url: this.trimbimUrl,
          },
          icon: {
            url: this.imageUrl,
          },
        },
      },
      {
        id: 'be57ec39-dfc1-47da-90bc-c2c16eb84116',
        attributeSets: {
          item: {
            data: {
              name: `Pressure regulator, Inside thread 20-80 kPaSTAP 1 1/2${inchesDataBaseExtension}-1 1/2${inchesDataBaseExtension}`,
              manufacturer: this.manufacturerId,
              productLine: this.productLineId,
              sheet: '6db4e024-f0c8-40e8-b2c8-8d6e584edb26',
              category: 'BALANCINGVALVE',
            },
          },
          catalogArticle: {
            data: {
              maximumPressureDifference: 15,
              maximumMediumTemperature: 0,
              minimumMediumTemperature: 0,
              pressureStage: 16,
              diameter1: 48.3,
              diameter1Description: `1 1/2${inchesDataBaseExtension}`,
              gtin: '7318793623904',
              manufacturerArtNo: '52 265-040',
              manufacturerUrl:
                'https://www.imi-hydronic.com/sites/nl/nl-nl/producten/inregeling-regeling-en-motoren-(aandrijvingen)/drukverschilregelaars/drukverschilregelaars/Pages/default.aspx',
              type: this.type2,
              specification: 'BPV2',
              etimArticleClass: 'EC01190',
              controlType: 2,
              length1: 1,
              length2: 15,
              externalLength1: 25,
              externalLength2: 35,
            },
          },
        },
        binaries: {
          modelGeometryTrimBim: {
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim',
          },
        },
      },
    ];
  }

  static get expectedResultForManufacturerQueryResult() {
    return new Array<Product>(
      {
        category: 'VALVE',
        manufacturerId: this.manufacturerId3,
        manufacturerName: 'Danfoss',
        productLineId: '',
        id: this.productId,
        name: '',
        diameter1Description: `3/4${inchesDataBaseExtension}`,
        diameter1DisplayingValue: '3/4 in',
        diameter1: '26.9',
        diameter2Description: 'unknown',
        diameter2DisplayingValue: 'unknown',
        diameter2: 'unknown',
        valveAngle: '45',
        type: this.type,
        etim: 'EC011490',
        controlType: 'unknown',
        specification: 'BPV',
        portToPortLength: NaN,
        portToPortLengthDisplayingValue: 'unknown',
        pressureStage: 'PN 10',
        image: this.imageUrl,
        maximumPressureDifference: '0 bar',
        minimumMediumTemperature: '0 °C',
        maximumMediumTemperature: '0 °C',
        temperatureRange: this.temperatureRange,
        gtin: '7318793784001',
        articleNumber: this.articleNumber,
        trimbimUrl: this.trimbimUrl,
        nominalVolumeFlowRate: 'unknown',
        connectionType: 'unknown',
        motorPower: 'unknown',
        dischargeHead: 'unknown',
      },
      {
        category: 'BALANCINGVALVE',
        manufacturerId: this.manufacturerId,
        manufacturerName: this.manufacturerName,
        productLineId: '',
        id: 'be57ec39-dfc1-47da-90bc-c2c16eb84116',
        name: '',
        diameter1Description: `1 1/2${inchesDataBaseExtension}`,
        diameter1DisplayingValue: '1 1/2 in',
        diameter1: '48.3',
        diameter2Description: 'unknown',
        diameter2DisplayingValue: 'unknown',
        diameter2: 'unknown',
        valveAngle: 'unknown',
        type: this.type2,
        etim: 'EC01190',
        controlType: 'Wheel',
        specification: 'BPV2',
        portToPortLength: 76,
        portToPortLengthDisplayingValue: '76 mm',
        pressureStage: 'PN 16',
        image: this.noImageUrl,
        maximumPressureDifference: '15 bar',
        minimumMediumTemperature: '0 °C',
        maximumMediumTemperature: '0 °C',
        temperatureRange: this.temperatureRange,
        gtin: '7318793623904',
        articleNumber: '52 265-040',
        trimbimUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim',
        nominalVolumeFlowRate: 'unknown',
        connectionType: 'unknown',
        motorPower: 'unknown',
        dischargeHead: 'unknown',
      }
    );
  }

  private static readonly ballancingValve = {
    id: EntityListMocks.productId2,
    attributeSets: {
      item: {
        data: {
          name: EntityListMocks.type2,
          manufacturer: EntityListMocks.manufacturerId2,
          productLine: '164801ba-e098-43ce-bff4-34fc279fbee1',
          sheet: '6d95ecb9-6fb5-4a0c-9b11-fd79b22c6be1',
          category: 'BALANCINGVALVE',
        },
      },
      catalogArticle: {
        data: {
          diameter1: 12,
          diameter1Description: '12',
          gtin: '4021343326127',
          manufacturerArtNo: '124002A12',
          manufacturerUrl: 'https://www.sanha.com/en/about-sanha/downloads/brochures/',
          type: EntityListMocks.type2,
        },
      },
    },
  };

  // Mock for OnContentReady event
  static getEvent(eventExist: boolean, componentExist: boolean, rowIndexByKey = -1) {
    if (!eventExist) {
      return undefined;
    }

    if (!componentExist) {
      return { component: undefined };
    }

    return {
      component: {
        getRowIndexByKey(key: any) {
          return rowIndexByKey;
        },
        getRowElement(index: number) {
          const thirdDivider = 3;
          return index < 0 || index % thirdDivider === 0 ? undefined : [{ classList: { add(cssClass: string) {} } }];
        },
        getScrollable() {
          return { scrollToElement(element: any) {} };
        },
        getDataSource() {
          return {
            items() {
              const elementsOnAPage = 11;
              return rowIndexByKey === elementsOnAPage
                ? [this.ballancingValve]
                : [this.ballancingValve, this.ballancingValve];
            },
          };
        },
      },
    };
  }

  static get dataGrid() {
    return {
      instance: {
        getScrollable() {
          return {
            scrollTo(index: number) {
              return;
            },
          };
        },
      },
    };
  }

  static get propertiesMapElement() {
    return { labelName: 'testLabel', objectPropertyName: 'testProperty' };
  }
}
