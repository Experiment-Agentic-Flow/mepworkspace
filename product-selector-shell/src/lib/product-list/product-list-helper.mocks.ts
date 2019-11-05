/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Product } from 'libs/ps/util/src/lib/models/product';

export class ProductListHelperMocks {
  static get componentResultsWithData() {
    return {
      id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
      attributeSets: {
        item: {
          metadata: {
            typeName: 'StabiComponent',
            typeVersion: '1.0',
            version: 1,
            creationTime: '2019-03-27T14:03:16Z',
            lastModifiedTime: '2019-03-27T14:03:16Z',
            state: 'Valid'
          },
          data: {
            name: '90° Bend F/F , 12-12',
            manufacturer: 'ba72fe46-6b27-476b-a602-0880f9a4f501',
            productLine: '164801ba-e098-43ce-bff4-34fc279fbee1',
            sheet: '6d95ecb9-6fb5-4a0c-9b11-fd79b22c6be1',
            usage: 'Piping',
            category: 'BEND',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          metadata: {
            typeName: 'Stabiplan.MepSchema.CatalogArticles.CatalogCircularBend',
            typeVersion: '1.0',
            version: 1,
            creationTime: '2019-03-27T14:03:16Z',
            lastModifiedTime: '2019-03-27T14:03:16Z',
            state: 'Valid'
          },
          data: {
            Angle: 90,
            InternalLength1: 0,
            InternalLength2: 0,
            ConnectionType2: 28,
            Diameter2: 12,
            Diameter2Description: '12',
            Length2: 15,
            ExternalLength2: 16,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 28,
            Diameter1: 12,
            Diameter1Description: '12',
            Length1: 15,
            ExternalLength1: 16,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'test',
            PressureStage: undefined,
            NullProperty: null,
            UndefinedProperty: undefined,
            EmptyStringProperty: '',
            ETIMArticleClass: 'EC003024',
            GTIN: '4021343326127',
            ManufacturerArtNo: '124002A12',
            ManufacturerUrl:
              'https://www.sanha.com/en/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: '90° Bend F/F',
            Language: 'EN-EN',
            ProductSeries: 'FF',
            NormId: 0
          }
        }
      }
    };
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
            metadata: {
              typeName: 'StabiComponent',
              typeVersion: '1.0',
              version: 1,
              creationTime: '2019-06-04T13:39:33Z',
              lastModifiedTime: '2019-06-04T13:39:33Z',
              state: 'Valid'
            },
            data: {
              name:
                'Thermostatic regulating valveTA-Therm, with measuring nipple 3/4\'\'-3/4\'\'',
              manufacturer: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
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
              state: 'Valid',
              language: null,
              regions: null,
              searchTerms: null,
              owner: null,
              source: null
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
              Diameter2Description: '3/4\'\'',
              Length2: 31,
              ExternalLength2: 15,
              ConnectionType1: 9,
              Diameter1: 26.9,
              Diameter1Description: '3/4\'\'',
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
            etag: '1569585273',
            data: null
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
            etag: '1569585273',
            data: null
          }
        }
      },
      {
        id: 'be57ec39-dfc1-47da-90bc-c2c16eb84116',
        attributeSets: {
          item: {
            metadata: {
              typeName: 'StabiComponent',
              typeVersion: '1.0',
              version: 1,
              creationTime: '2019-06-04T13:39:35Z',
              lastModifiedTime: '2019-06-04T13:39:35Z',
              state: 'Valid'
            },
            data: {
              name:
                'Pressure regulator, Inside thread 20-80 kPaSTAP 1 1/2\'\'-1 1/2\'\'',
              manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
              productLine: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
              sheet: '6db4e024-f0c8-40e8-b2c8-8d6e584edb26',
              usage: 'Piping',
              category: 'BALANCINGVALVE',
              subcategory: 'STANDARD'
            }
          },
          catalogArticle: {
            metadata: {
              typeName: 'CatalogValveBalancingStandardNoControl',
              typeVersion: '1.0',
              version: 1,
              creationTime: '2019-06-04T13:39:35Z',
              lastModifiedTime: '2019-06-04T13:39:35Z',
              state: 'Valid'
            },
            data: {
              ControlType: 0,
              ControlAngle: 60,
              PressureConnectionAngle1: 120,
              PressureConnectionAngle2: 120,
              PressureConnectionPosition1: 0,
              PressureConnectionPosition2: -24.25,
              KVS: 0,
              HeightAboveAxis: 181,
              MaximumPressureDifference: 15,
              MaximumMediumTemperature: 0,
              MinimumMediumTemperature: 0,
              PressureStage: 16,
              Specification: 'STAP',
              ConnectionType2: 9,
              Diameter2: 48.3,
              Diameter2Description: '1 1/2\'\'',
              Length2: 48.5,
              ExternalLength2: 19,
              ConnectionType1: 9,
              Diameter1: 48.3,
              Diameter1Description: '1 1/2\'\'',
              Length1: 48.5,
              ExternalLength1: 19,
              InsulationThickness: 0,
              ArticleProviderName: 'IMI Hydronic Engineering',
              ETIMArticleClass: 'EC011549',
              GTIN: '7318793623904',
              ManufacturerArtNo: '52 265-040',
              ManufacturerUrl:
                'https://www.imi-hydronic.com/sites/nl/nl-nl/producten/inregeling-regeling-en-motoren-(aandrijvingen)/drukverschilregelaars/drukverschilregelaars/Pages/default.aspx',
              Runner: 0,
              Source: 0,
              Subcategory: 'STANDARD',
              Type: 'Pressure regulator, Inside thread 20-80 kPa',
              Language: 'EN-EN',
              ProductSeries: 'STAP',
              NormId: 0
            }
          }
        },
        binaries: {
          ModelGeometryTrimBim: {
            type: 'TrimBim geometry',
            description: 'TrimBim geometry generated with Stabiplan Content',
            fileName:
              'be57ec39-dfc1-47da-90bc-c2c16eb84116_ModelGeometryTrimBim.trb8',
            mimeType: 'application/octet-stream',
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim',
            permanentUrl:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/be57ec39-dfc1-47da-90bc-c2c16eb84116/ModelGeometryTrimBim',
            etag: '1571154686'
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
}
