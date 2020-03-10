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
  static mepSchemaUrlDanfossSearchTerm = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=attributeSets.catalogArticle.data.Diameter1Description%3D%2225%22%26%26(item.data.category%3D%22danfoss%22)&SearchTerm=danfoss`;
  static mepSchemaUrlGeneric = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=attributeSets.catalogArticle.data.Diameter1Description%3D%2225%22%26%26(item.data.manufacturer%3D%22generic%22)`;
  static mepSchemaUrlGenericValveSearchTerm = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=(item.data.manufacturer%3D%22generic%22%7C%7Citem.data.manufacturer%3D%22spirax%22)%26%26(item.data.category%3D%22valve%22%7C%7Citem.data.category%3D%22ballValve%22)&SearchTerm=Spirax`;
  static productUrl = 'Component';

  static trimbleId = '29d5ed45-9243-47c3-9594-9e55661b7db0';
  static readonly danfossManufacturerTrimbeId =
    '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99';
  static readonly danfossProductLineTrimbeId =
    '18c3912b-e437-41d2-8566-5e6d654ee1df';
  static readonly hydronicProductLine = 'IMI Hydronic Engineering';

  static get componentResultsWithData() {
    return {
      data: this.testBend,
      nextParams: { pageToken: false }
    };
  }
  static get resultGetProductListWithPagination() {
    return {
      data: this.testBend,
      pageToken: false
    };
  }

  static get componentJsonResult() {
    return this.testBend;
  }

  static get getCollectionListResult() {
    return [
      this.testBend,
      {
        ...this.testBend,
        attributeSets: {
          item: {
            metadata: {
              typeName: 'StabiComponent2'
            }
          }
        }
      }
    ];
  }

  static get manufacturerQueryResult() {
    return [
      this.testManufacturer,
      {
        ...this.testManufacturer,
        attributeSets: {
          MEPInformation: {
            data: {
              provider: 'Generic'
            }
          },
          item: {
            data: {
              description: 'Generic',
              name: 'Generic',
              title: 'Generic'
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
        id: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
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
      this.testProductLine,
      {
        ...this.testProductLine,
        attributeSets: {
          MEPInformation: {
            data: {
              productLine: DataAccessMSDSServiceMocks.hydronicProductLine
            }
          },
          item: {
            data: {
              description: 'Piping',
              manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
              name: DataAccessMSDSServiceMocks.hydronicProductLine,
              title: DataAccessMSDSServiceMocks.hydronicProductLine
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
        id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId,
        name: 'Danfoss',
        manufacturerId: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId
      },
      {
        id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
        name: DataAccessMSDSServiceMocks.hydronicProductLine,
        manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
      }
    ];
  }

  static get sheetQueryResult() {
    return [
      {
        id: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
        'item.data.manufacturer':
          DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId
      }
    ];
  }

  static get sheetWithMepInformationCategoryQueryResult() {
    return [
      {
        id: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
        'item.data.manufacturer':
          DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
        'MEPInformation.data.category': 'BALLVALVE'
      }
    ];
  }

  static get getManufacturersAndProductLinesResult() {
    return [this.testManufacturerAndProductLine];
  }

  static get getManufacturersAndProductLinesWithCategoryResult() {
    return [
      {
        ...this.testManufacturerAndProductLine,
        categories: new Set<string>(['BALLVALVE'])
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
        'item.data.manufacturer':
          DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
        'item.data.productLine':
          DataAccessMSDSServiceMocks.danfossProductLineTrimbeId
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
        displayValue: '48.3',
        dictionary: [
          {
            category: 'THREEWAYVALVE',
            manufacturer: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId
          }
        ],
        disabled: false
      },
      {
        sortingValue: 20,
        value: '20',
        displayValue: '20',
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
            }
          },
          item: null
        },
        id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId
      }
    ];
  }

  static get productLineEmptyIdQueryResult() {
    return [
      {
        ...this.testProductLine,
        id: ''
      }
    ];
  }

  static get manufacturerEmptyItemQueryResult() {
    return [
      {
        ...this.testManufacturer,
        attributeSets: {
          item: undefined
        }
      }
    ];
  }

  static get manufacturerEmptyIdQueryResult() {
    return [
      {
        ...this.testManufacturer,
        id: ''
      }
    ];
  }

  private static readonly testBend = {
    id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
    attributeSets: {
      item: {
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

  private static readonly testManufacturer = {
    attributeSets: {
      MEPInformation: {
        data: {
          gln: '5790001082253',
          provider: 'Danfoss'
        }
      },
      item: {
        data: {
          description: 'Danfoss',
          name: 'Danfoss',
          title: 'Danfoss'
        }
      }
    },
    id: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId
  };

  private static readonly testProductLine = {
    attributeSets: {
      MEPInformation: {
        data: {
          module: 'Piping',
          productLine: 'Danfoss'
        }
      },
      item: {
        data: {
          description: 'Piping',
          manufacturer: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
          name: 'Danfoss',
          title: 'Danfoss'
        }
      }
    },
    id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId
  };

  private static readonly testManufacturerAndProductLine = {
    id: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
    name: 'Danfoss',
    productLineList: [
      {
        id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId,
        name: 'Danfoss',
        manufacturerId: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId
      }
    ],
    categories: new Set<string>(),
    disabled: false
  };
}
