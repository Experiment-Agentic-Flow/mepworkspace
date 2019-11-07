/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Product } from 'libs/ps/util/src/lib/models/product';
import { of } from 'rxjs/internal/observable/of';

export class ProductListMocks {
  static get componentResults() {
    return {
      id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
      attributeSets: {
        item: {
          data: {
            name: '90° Bend F/F , 12-12',
            manufacturer: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
            productLine: '164801ba-e098-43ce-bff4-34fc279fbee1',
            sheet: '6d95ecb9-6fb5-4a0c-9b11-fd79b22c6be1',
            category: 'BEND'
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
            Type: '90° Bend F/F'
          }
        }
      }
    };
  }

  static get componentWithDataNode() {
    return {
      data: [
        {
          id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
          attributeSets: {
            item: {
              data: {
                name: '90° Bend F/F , 12-12',
                manufacturer: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
                productLine: '164801ba-e098-43ce-bff4-34fc279fbee1',
                sheet: '6d95ecb9-6fb5-4a0c-9b11-fd79b22c6be1',
                category: 'BEND'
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
                Type: '90° Bend F/F'
              }
            }
          }
        }
      ]
    };
  }

  static get filterStoreMockWithNullSelectedCategory() {
    return {
      selectedCategory: null,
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
      category: '90° Bend F/F',
      manufacturerId: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
      manufacturerName: '-',
      productLineId: '',
      id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
      name: '',
      diameter1Description: '12',
      diameter1: 12,
      valveAngle: NaN,
      pressureStage: NaN,
      image: 'assets/no-image.png',
      maximumPressureDifference: NaN,
      minimumMediumTemperature: NaN,
      maximumMediumTemperature: NaN,
      gtin: '4021343326127',
      articleNumber: '124002A12',
      trimbimUrl: undefined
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
                'Thermostatic regulating valveTA-Therm, with measuring nipple 3/4\'\'-3/4\'\'',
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
              Diameter1Description: '3/4\'\'',
              ArticleProviderName: 'IMI Hydronic Engineering',
              GTIN: '7318793784001',
              ManufacturerArtNo: '52 720-820',
              ManufacturerUrl: 'http://www.imi-hydronic.com',
              Type: 'Thermostatic regulating valve'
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
                'Pressure regulator, Inside thread 20-80 kPaSTAP 1 1/2\'\'-1 1/2\'\'',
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
              Diameter1Description: '1 1/2\'\'',
              GTIN: '7318793623904',
              ManufacturerArtNo: '52 265-040',
              ManufacturerUrl:
                'https://www.imi-hydronic.com/sites/nl/nl-nl/producten/inregeling-regeling-en-motoren-(aandrijvingen)/drukverschilregelaars/drukverschilregelaars/Pages/default.aspx',
              Type: 'Pressure regulator, Inside thread 20-80 kPa'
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
        category: 'Thermostatic regulating valve',
        manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        manufacturerName: 'Danfoss',
        productLineId: '',
        id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
        name: '',
        diameter1Description: '3/4\'\'',
        diameter1: 26.9,
        valveAngle: 45,
        pressureStage: 10,
        image:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
        maximumPressureDifference: 0,
        minimumMediumTemperature: 0,
        maximumMediumTemperature: 0,
        gtin: '7318793784001',
        articleNumber: '52 720-820',
        trimbimUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim'
      },
      {
        category: 'Pressure regulator, Inside thread 20-80 kPa',
        manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        manufacturerName: 'IMI Hydronic Engineering',
        productLineId: '',
        id: 'be57ec39-dfc1-47da-90bc-c2c16eb84116',
        name: '',
        diameter1Description: '1 1/2\'\'',
        diameter1: 48.3,
        valveAngle: NaN,
        pressureStage: 16,
        image: 'assets/no-image.png',
        maximumPressureDifference: 15,
        minimumMediumTemperature: 0,
        maximumMediumTemperature: 0,
        gtin: '7318793623904',
        articleNumber: '52 265-040',
        trimbimUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim'
      }
    );
  }

  static get productListWithData() {
    return {
      data: new Array<Product>(
        {
          category: 'Thermostatic regulating valve',
          manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
          manufacturerName: 'Danfoss',
          productLineId: '',
          id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
          name: '',
          diameter1Description: '3/4\'\'',
          diameter1: 26.9,
          valveAngle: 45,
          pressureStage: 10,
          image:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/Icon',
          maximumPressureDifference: 0,
          minimumMediumTemperature: 0,
          maximumMediumTemperature: 0,
          gtin: '7318793784001',
          articleNumber: '52 720-820',
          trimbimUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d70c1e78-9153-4419-bff1-4ce6f7829e88/ModelGeometryTrimBim'
        },
        {
          category: 'Pressure regulator, Inside thread 20-80 kPa',
          manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
          manufacturerName: 'IMI Hydronic Engineering',
          productLineId: '',
          id: 'be57ec39-dfc1-47da-90bc-c2c16eb84116',
          name: '',
          diameter1Description: '1 1/2\'\'',
          diameter1: 48.3,
          valveAngle: NaN,
          pressureStage: 16,
          image: 'assets/no-image.png',
          maximumPressureDifference: 15,
          minimumMediumTemperature: 0,
          maximumMediumTemperature: 0,
          gtin: '7318793623904',
          articleNumber: '52 265-040',
          trimbimUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim'
        }
      )
    };
  }
}
