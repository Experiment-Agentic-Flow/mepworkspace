/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  Product,
  inchesDataBaseExtension
} from '@contentselectorworkspacenew/ps/util';

export class ProductListMocks {
  static get componentResults() {
    return this.ballancingValve;
  }

  static get componentWithDataNode() {
    return {
      data: [this.ballancingValve],
      pageToken: true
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
            category: 'PUMP'
          }
        }
      }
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
            manufacturer: null
          }
        }
      }
    };
  }

  static get parsedValve() {
    return {
      category: 'VALVE',
      type: 'Thermostatic regulating valve',
      manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
      manufacturerName: 'IMI Hydronic Engineering',
      productLineId: '',
      id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
      name: '',
      diameter1Description: '3/4',
      diameter1DisplayingValue: '3/4 mm',
      diameter1: '26.9',
      diameter2Description: '3/4',
      diameter2DisplayingValue: '3/4 mm',
      diameter2: '26.9',
      valveAngle: '45',
      pressureStage: 'PN 10',
      image:
        'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
      maximumPressureDifference: '0 bar',
      minimumMediumTemperature: '0 °C',
      maximumMediumTemperature: '0 °C',
      temperatureRange: '0 °C - 0 °C',
      articleNumber: '52 720-820',
      gtin: '7318793784001',
      trimbimUrl:
        'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim',
      specification: 'TA-Therm, with measuring nipple',
      etim: 'EC011516',
      controlType: 'unknown',
      portToPortLength: 92,
      portToPortLengthDisplayingValue: '92 mm',
      nominalVolumeFlowRate: 'unknown',
      connectionType: 'InsideThread',
      motorPower: 'unknown',
      dischargeHead: 'unknown'
    };
  }

  static get parsedProduct() {
    return {
      category: 'PUMP',
      type: 'Pressure regulator, Inside thread 20-80 kPa',
      manufacturerId: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
      productLineId: '',
      id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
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
      image: 'assets/no-image.png',
      maximumPressureDifference: 'unknown'
    };
  }

  static get filterStoreMockWithNullSelectedDiameter() {
    return {
      selectedCategory: undefined,
      categories: ['VALVE, BALANCINGVALVE'],
      selectedManufacturers: [],
      selectedDiameter: undefined,
      searchedWord: ''
    };
  }

  static get filterStoreMockWithNullSelectedCategory() {
    return {
      selectedCategory: undefined,
      categories: ['VALVE, BALANCINGVALVE'],
      selectedManufacturers: [],
      selectedDiameter: 12,
      searchedWord: ''
    };
  }

  static get filterStoreMockWithSelectedCategory() {
    return {
      selectedCategory: 'VALVE',
      categories: ['VALVE, BALANCINGVALVE'],
      selectedManufacturers: [],
      selectedDiameter: 12,
      searchedWord: ''
    };
  }

  static get manufacturersList() {
    return [
      {
        id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        name: 'Danfoss',
        productLineList: [
          {
            id: '18c3912b-e437-41d2-8566-5e6d654ee1df',
            name: 'Danfoss',
            manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
          }
        ]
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
        ]
      }
    ];
  }

  static get expectedResultForComponentResultsWithData() {
    return new Array<Product>({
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
    });
  }

  static get manufacturerQueryResult() {
    return [
      {
        id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
        attributeSets: {
          item: {
            data: {
              name:
                'Thermostatic regulating valveTA-Therm, with measuring nipple 3/4' +
                inchesDataBaseExtension +
                '-3/4' +
                inchesDataBaseExtension,
              manufacturer: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
              productLine: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
              sheet: 'e07f56da-ebfe-4aef-9b7e-6821006e2b9f',
              category: 'VALVE'
            }
          },
          catalogArticle: {
            data: {
              ValveAngle: 45,
              MaximumPressureDifference: 0,
              MaximumMediumTemperature: 0,
              MinimumMediumTemperature: 0,
              PressureStage: 10,
              Diameter1: 26.9,
              Diameter1Description: '3/4' + inchesDataBaseExtension,
              ArticleProviderName: 'IMI Hydronic Engineering',
              GTIN: '7318793784001',
              ManufacturerArtNo: '52 720-820',
              ManufacturerUrl: 'http://www.imi-hydronic.com',
              Type: 'Thermostatic regulating valve',
              Specification: 'BPV',
              ETIMArticleClass: 'EC011490',
              Length1: 10,
              Length2: NaN,
              ExternalLength1: 25,
              ExternalLength2: 35
            }
          }
        },
        binaries: {
          ModelGeometryTrimBim: {
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim'
          },
          Icon: {
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon'
          }
        }
      },
      {
        id: 'be57ec39-dfc1-47da-90bc-c2c16eb84116',
        attributeSets: {
          item: {
            data: {
              name:
                'Pressure regulator, Inside thread 20-80 kPaSTAP 1 1/2' +
                inchesDataBaseExtension +
                '-1 1/2' +
                inchesDataBaseExtension,
              manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
              productLine: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
              sheet: '6db4e024-f0c8-40e8-b2c8-8d6e584edb26',
              category: 'BALANCINGVALVE'
            }
          },
          catalogArticle: {
            data: {
              MaximumPressureDifference: 15,
              MaximumMediumTemperature: 0,
              MinimumMediumTemperature: 0,
              PressureStage: 16,
              Diameter1: 48.3,
              Diameter1Description: '1 1/2' + inchesDataBaseExtension,
              GTIN: '7318793623904',
              ManufacturerArtNo: '52 265-040',
              ManufacturerUrl:
                'https://www.imi-hydronic.com/sites/nl/nl-nl/producten/inregeling-regeling-en-motoren-(aandrijvingen)/drukverschilregelaars/drukverschilregelaars/Pages/default.aspx',
              Type: 'Pressure regulator, Inside thread 20-80 kPa',
              Specification: 'BPV2',
              ETIMArticleClass: 'EC01190',
              ControlType: 2,
              Length1: 1,
              Length2: 15,
              ExternalLength1: 25,
              ExternalLength2: 35
            }
          }
        },
        binaries: {
          ModelGeometryTrimBim: {
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim'
          }
        }
      }
    ];
  }

  static get expectedResultForManufacturerQueryResult() {
    return new Array<Product>(
      {
        category: 'VALVE',
        manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        manufacturerName: 'Danfoss',
        productLineId: '',
        id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
        name: '',
        diameter1Description: '3/4' + inchesDataBaseExtension,
        diameter1DisplayingValue: '3/4 in',
        diameter1: '26.9',
        diameter2Description: 'unknown',
        diameter2DisplayingValue: 'unknown',
        diameter2: 'unknown',
        valveAngle: '45',
        type: 'Thermostatic regulating valve',
        etim: 'EC011490',
        controlType: 'unknown',
        specification: 'BPV',
        portToPortLength: NaN,
        portToPortLengthDisplayingValue: 'unknown',
        pressureStage: 'PN 10',
        image:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
        maximumPressureDifference: '0 bar',
        minimumMediumTemperature: '0 °C',
        maximumMediumTemperature: '0 °C',
        temperatureRange: '0 °C - 0 °C',
        gtin: '7318793784001',
        articleNumber: '52 720-820',
        trimbimUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim',
        nominalVolumeFlowRate: 'unknown',
        connectionType: 'unknown',
        motorPower: 'unknown',
        dischargeHead: 'unknown'
      },
      {
        category: 'BALANCINGVALVE',
        manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        manufacturerName: 'IMI Hydronic Engineering',
        productLineId: '',
        id: 'be57ec39-dfc1-47da-90bc-c2c16eb84116',
        name: '',
        diameter1Description: '1 1/2' + inchesDataBaseExtension,
        diameter1DisplayingValue: '1 1/2 in',
        diameter1: '48.3',
        diameter2Description: 'unknown',
        diameter2DisplayingValue: 'unknown',
        diameter2: 'unknown',
        valveAngle: 'unknown',
        type: 'Pressure regulator, Inside thread 20-80 kPa',
        etim: 'EC01190',
        controlType: 'Wheel',
        specification: 'BPV2',
        portToPortLength: 76,
        portToPortLengthDisplayingValue: '76 mm',
        pressureStage: 'PN 16',
        image: 'assets/no-image.png',
        maximumPressureDifference: '15 bar',
        minimumMediumTemperature: '0 °C',
        maximumMediumTemperature: '0 °C',
        temperatureRange: '0 °C - 0 °C',
        gtin: '7318793623904',
        articleNumber: '52 265-040',
        trimbimUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim',
        nominalVolumeFlowRate: 'unknown',
        connectionType: 'unknown',
        motorPower: 'unknown',
        dischargeHead: 'unknown'
      }
    );
  }

  private static readonly ballancingValve = {
    id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
    attributeSets: {
      item: {
        data: {
          name: 'Pressure regulator, Inside thread 20-80 kPa',
          manufacturer: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
          productLine: '164801ba-e098-43ce-bff4-34fc279fbee1',
          sheet: '6d95ecb9-6fb5-4a0c-9b11-fd79b22c6be1',
          category: 'BALANCINGVALVE'
        }
      },
      catalogArticle: {
        data: {
          Diameter1: 12,
          Diameter1Description: '12',
          GTIN: '4021343326127',
          ManufacturerArtNo: '124002A12',
          ManufacturerUrl:
            'https://www.sanha.com/en/about-sanha/downloads/brochures/',
          Type: 'Pressure regulator, Inside thread 20-80 kPa'
        }
      }
    }
  };

  // Mock for OnContentReady event
  static getEvent(
    eventExist: boolean,
    componentExist: boolean,
    rowIndexByKey: number = -1
  ) {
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
          if (index < 0 || index % 3 === 0) {
            return undefined;
          }
          return [{ classList: { add(cssClass: string) {} } }];
        },
        getScrollable() {
          return { scrollToElement(element: any) {} };
        },
        getDataSource() {
          return {
            items() {
              if (rowIndexByKey === 11) {
                return [this.ballancingValve];
              }
              return [this.ballancingValve, this.ballancingValve];
            }
          };
        }
      }
    };
  }
}
