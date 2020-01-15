/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Value } from '../set-extend/value.entity';

export class DataAccessMSDSServiceMocks {
  static readonly stringEmpty = '';
  static mepSchemaBaseUrl =
    'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/';
  static mepSchemaComponentCollectionsBaseUrl =
    'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list';
  static mepSchemaUrlGenericDanfoss = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=(item.data.manufacturer%3D%22generic%22)%26%26(item.data.category%3D%22danfoss%22)`;
  static mepSchemaUrlDanfossSearchTerm = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=attributeSets.catalogArticle.data.Diameter1%3D25%26%26(item.data.category%3D%22danfoss%22)&SearchTerm=danfoss`;
  static mepSchemaUrlGeneric = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=attributeSets.catalogArticle.data.Diameter1%3D25%26%26(item.data.manufacturer%3D%22generic%22)`;
  static mepSchemaUrlGenericValveSearchTerm = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=(item.data.manufacturer%3D%22generic%22%7C%7Citem.data.manufacturer%3D%22spirax%22)%26%26(item.data.category%3D%22valve%22%7C%7Citem.data.category%3D%22ballValve%22)&SearchTerm=Spirax`;

  static get componentResultsWithData() {
    return {
      data: {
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
              typeName:
                'Stabiplan.MepSchema.CatalogArticles.CatalogCircularBend',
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
      }
    };
  }

  static get componentJsonResult() {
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

  static get getCollectionListResult() {
    return [
      {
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
              typeName:
                'Stabiplan.MepSchema.CatalogArticles.CatalogCircularBend',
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
      },
      {
        id: '34e842a2-ff96-42f1-a06d-e6a378b6e89e',
        attributeSets: {
          item: {
            metadata: {
              typeName: 'StabiComponent2',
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
              typeName:
                'Stabiplan.MepSchema.CatalogArticles.CatalogCircularBend',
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
      }
    ];
  }

  static get manufacturerQueryResult() {
    return [
      {
        attributeSets: {
          MEPInformation: {
            data: {
              gln: '5790001082253',
              provider: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:56:54Z',
              lastModifiedTime: '2019-06-04T12:56:54Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: {
            data: {
              description: 'Danfoss',
              name: 'Danfoss',
              title: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:56:54Z',
              lastModifiedTime: '2019-06-04T12:56:54Z',
              state: 'Valid',
              typeName: 'Manufacturer',
              typeVersion: '1.0',
              version: 1
            }
          }
        },
        id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
      },
      {
        attributeSets: {
          MEPInformation: {
            data: {
              gln: '5790001082253',
              provider: 'Generic'
            },
            metadata: {
              creationTime: '2019-06-04T12:56:54Z',
              lastModifiedTime: '2019-06-04T12:56:54Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: {
            data: {
              description: 'Generic',
              name: 'Generic',
              title: 'Generic'
            },
            metadata: {
              creationTime: '2019-06-04T12:56:54Z',
              lastModifiedTime: '2019-06-04T12:56:54Z',
              state: 'Valid',
              typeName: 'Manufacturer',
              typeVersion: '1.0',
              version: 1
            }
          }
        },
        id: '123d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
      }
    ];
  }

  static get mapManufacturerResult() {
    return [
      {
        id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        name: 'Danfoss',
        productLineList: []
      },
      {
        id: '123d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        name: 'Generic',
        productLineList: []
      }
    ];
  }

  static get productLineQueryResult() {
    return [
      {
        attributeSets: {
          MEPInformation: {
            data: {
              module: 'Piping',
              productLine: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:58:24Z',
              lastModifiedTime: '2019-06-04T12:58:24Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: {
            data: {
              description: 'Piping',
              manufacturer: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
              name: 'Danfoss',
              title: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:58:24Z',
              lastModifiedTime: '2019-06-04T12:58:24Z',
              state: 'Valid',
              typeName: 'ProductLine',
              typeVersion: '1.0',
              version: 1
            }
          }
        },
        id: '18c3912b-e437-41d2-8566-5e6d654ee1df'
      },
      {
        attributeSets: {
          MEPInformation: {
            data: {
              module: 'Piping',
              productLine: 'IMI Hydronic Engineering'
            },
            metadata: {
              creationTime: '2019-06-04T13:39:28Z',
              lastModifiedTime: '2019-06-04T13:39:28Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: {
            data: {
              description: 'Piping',
              manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
              name: 'IMI Hydronic Engineering',
              title: 'IMI Hydronic Engineering'
            },
            metadata: {
              creationTime: '2019-06-04T13:39:28Z',
              lastModifiedTime: '2019-06-04T13:39:28Z',
              state: 'Valid',
              typeName: 'ProductLine',
              typeVersion: '1.0',
              version: 1
            }
          }
        },
        id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac'
      }
    ];
  }

  static get mapProductLineResult() {
    return [
      {
        id: '18c3912b-e437-41d2-8566-5e6d654ee1df',
        name: 'Danfoss',
        manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
      },
      {
        id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
        name: 'IMI Hydronic Engineering',
        manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
      }
    ];
  }

  static get sheetQueryResult() {
    return [
      {
        id: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
        'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
      }
    ];
  }

  static get getManufacturersAndProductLinesResult() {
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
        ],
        categories: new Set<string>(),
        disabled: false
      }
    ];
  }

  static get sheetWithMepInformationCategoryQueryResult() {
    return [
      {
        id: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
        'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        'MEPInformation.data.category': 'BALLVALVE'
      }
    ];
  }

  static get getManufacturersAndProductLinesWithCategoryResult() {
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
        ],
        categories: new Set<string>(['BALLVALVE']),
        disabled: false
      }
    ];
  }

  static get diametersQueryResult() {
    return [
      {
        'attributeSets.catalogArticle.data.Diameter1': 48.3,
        'attributeSets.catalogArticle.data.Diameter1Description': '48.3',
        id: 'fc9eb459-b5ad-430a-abd4-6db97d1c19a4',
        'item.data.category': 'THREEWAYVALVE',
        'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        'item.data.productLine': '18c3912b-e437-41d2-8566-5e6d654ee1df'
      },
      {
        'attributeSets.catalogArticle.data.Diameter1': 20,
        'attributeSets.catalogArticle.data.Diameter1Description': '20',
        id: 'fc9eb459-b5ad-430a-abd4-6db97d1c1934',
        'item.data.category': 'THREEWAYVALVE',
        'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f13cc78fb3f99',
        'item.data.productLine': '18c3912b-e437-41d2-8566-5e6d6543ee1df'
      }
    ];
  }

  static get returnedDiametersQueryResult(): Value[] {
    return [
      {
        sortingValue: 48.3,
        value: '48.3',
        dictionary: [
          {
            category: 'THREEWAYVALVE',
            manufacturer: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
          }
        ],
        disabled: false
      },
      {
        sortingValue: 20,
        value: '20',
        dictionary: [
          {
            category: 'THREEWAYVALVE',
            manufacturer: '610d77e2-bf5f-4254-a8ce-1f13cc78fb3f99'
          }
        ],
        disabled: false
      }
    ];
  }

  static get productLineEmptyItemQueryResult() {
    return [
      {
        attributeSets: {
          MEPInformation: {
            data: {
              module: 'Piping',
              productLine: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:58:24Z',
              lastModifiedTime: '2019-06-04T12:58:24Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: null
        },
        id: '18c3912b-e437-41d2-8566-5e6d654ee1df'
      }
    ];
  }
  static get productLineEmptyIdQueryResult() {
    return [
      {
        attributeSets: {
          MEPInformation: {
            data: {
              module: 'Piping',
              productLine: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:58:24Z',
              lastModifiedTime: '2019-06-04T12:58:24Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: {
            data: {
              description: 'Piping',
              manufacturer: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
              name: 'Danfoss',
              title: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:58:24Z',
              lastModifiedTime: '2019-06-04T12:58:24Z',
              state: 'Valid',
              typeName: 'ProductLine',
              typeVersion: '1.0',
              version: 1
            }
          }
        },
        id: ''
      }
    ];
  }
  static get manufacturerEmptyItemQueryResult() {
    return [
      {
        attributeSets: {
          MEPInformation: {
            data: {
              gln: '5790001082253',
              provider: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:56:54Z',
              lastModifiedTime: '2019-06-04T12:56:54Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: undefined
        },
        id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
      }
    ];
  }
  static get manufacturerEmptyIdQueryResult() {
    return [
      {
        attributeSets: {
          MEPInformation: {
            data: {
              gln: '5790001082253',
              provider: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:56:54Z',
              lastModifiedTime: '2019-06-04T12:56:54Z',
              state: 'Valid',
              typeName: 'MEPInformation',
              typeVersion: '1.0',
              version: 1
            }
          },
          item: {
            data: {
              description: 'Danfoss',
              name: 'Danfoss',
              title: 'Danfoss'
            },
            metadata: {
              creationTime: '2019-06-04T12:56:54Z',
              lastModifiedTime: '2019-06-04T12:56:54Z',
              state: 'Valid',
              typeName: 'Manufacturer',
              typeVersion: '1.0',
              version: 1
            }
          }
        },
        id: ''
      }
    ];
  }
}
