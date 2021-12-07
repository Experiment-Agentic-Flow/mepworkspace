/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Value } from '../set-extend/value.entity';

export class DataAccessMSDSServiceMocks {
  static readonly stringEmpty = '';
  static mepSchemaBaseUrl = 'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/';
  static mepSchemaComponentCollectionsBaseUrl =
    'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list';
  static mepSchemaUrlGenericDanfoss = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=(item.data.manufacturer%3D%22generic%22)%26%26(item.data.category%3D%22danfoss%22)`;
  static mepSchemaUrlDanfossSearchTerm = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=attributeSets.catalogArticle.data.diameter1Description%3D%2225%22%26%26(item.data.category%3D%22danfoss%22)&SearchTerm=danfoss`;
  static mepSchemaUrlGeneric = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=attributeSets.catalogArticle.data.diameter1Description%3D%2225%22%26%26(item.data.manufacturer%3D%22generic%22)`;
  static mepSchemaUrlGenericValveSearchTerm = `${DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl}?CurrentPage=1&&ItemsOnPage=11&&Filters=(item.data.manufacturer%3D%22generic%22%7C%7Citem.data.manufacturer%3D%22spirax%22)%26%26(item.data.category%3D%22valve%22%7C%7Citem.data.category%3D%22ballValve%22)&SearchTerm=Spirax`;
  static productUrl = 'Component';

  static trimbleId = '29d5ed45-9243-47c3-9594-9e55661b7db0';
  static readonly danfossManufacturerTrimbeId = '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99';
  static readonly danfossProductLineTrimbeId = '18c3912b-e437-41d2-8566-5e6d654ee1df';
  static readonly hydronicProductLine = 'IMI Hydronic Engineering';

  static get componentResultsWithData() {
    return {
      data: this.testBend,
      nextParams: { pageToken: false },
    };
  }
  static get resultGetProductListWithPagination() {
    return {
      data: this.testBend,
      pageToken: false,
    };
  }

  static get getFlexibleBend() {
    return {
      ...this.testBend,
      attributeSets: {
        ...this.testBend.attributeSets,
        catalogArticle: {
          ...this.testBend.attributeSets.catalogArticle,
          data: {
            ...this.testBend.attributeSets.catalogArticle.data,
            type: 'Flexible Bend Type',
          },
        },
      },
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
              typeName: 'StabiComponent2',
            },
          },
        },
      },
    ];
  }

  static get manufacturerQueryResult() {
    return [
      this.testManufacturer,
      {
        ...this.testManufacturer,
        attributeSets: {
          mepInformation: {
            data: {
              provider: 'Generic',
            },
          },
          item: {
            data: {
              description: 'Generic',
              name: 'Generic',
              title: 'Generic',
            },
          },
        },
        id: '123d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
      },
    ];
  }

  static get mapManufacturerResult() {
    return [
      {
        id: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
        name: 'Danfoss',
        productLineList: [],
      },
      {
        id: '123d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        name: 'Generic',
        productLineList: [],
      },
    ];
  }

  static get productLineQueryResult() {
    return [
      this.testProductLine,
      {
        ...this.testProductLine,
        attributeSets: {
          mepInformation: {
            data: {
              productLine: DataAccessMSDSServiceMocks.hydronicProductLine,
            },
          },
          item: {
            data: {
              description: 'Piping',
              manufacturer: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
              name: DataAccessMSDSServiceMocks.hydronicProductLine,
              title: DataAccessMSDSServiceMocks.hydronicProductLine,
            },
          },
        },
        id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
      },
    ];
  }

  static get mapProductLineResult() {
    return [
      {
        id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId,
        name: 'Danfoss',
        manufacturerId: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
      },
      {
        id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
        name: DataAccessMSDSServiceMocks.hydronicProductLine,
        manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
      },
    ];
  }

  static get sheetQueryResult() {
    return [
      {
        id: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
        'item.data.manufacturer': DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
      },
    ];
  }

  static get sheetWithMepInformationCategoryQueryResult() {
    return [
      {
        id: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
        'item.data.manufacturer': DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
        'mepInformation.data.category': 'BALLVALVE',
      },
    ];
  }

  static get getManufacturersAndProductLinesResult() {
    return [this.testManufacturerAndProductLine];
  }

  static get getManufacturersAndProductLinesWithCategoryResult() {
    return [
      {
        ...this.testManufacturerAndProductLine,
        categories: new Set<string>(['BALLVALVE']),
      },
    ];
  }

  static get diametersQueryResult() {
    return [
      {
        'attributeSets.catalogArticle.data.diameter1': 48.3,
        'attributeSets.catalogArticle.data.diameter1Description': '48.3',
        id: 'fc9eb459-b5ad-430a-abd4-6db97d1c19a4',
        'item.data.category': 'THREEWAYVALVE',
        'item.data.manufacturer': DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
        'item.data.productLine': DataAccessMSDSServiceMocks.danfossProductLineTrimbeId,
      },
      {
        'attributeSets.catalogArticle.data.diameter1': 20,
        'attributeSets.catalogArticle.data.diameter1Description': '20',
        id: 'fc9eb459-b5ad-430a-abd4-6db97d1c1934',
        'item.data.category': 'THREEWAYVALVE',
        'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f13cc78fb3f99',
        'item.data.productLine': '18c3912b-e437-41d2-8566-5e6d6543ee1df',
      },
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
            manufacturer: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
          },
        ],
        disabled: false,
      },
      {
        sortingValue: 20,
        value: '20',
        displayValue: '20',
        dictionary: [
          {
            category: 'THREEWAYVALVE',
            manufacturer: '610d77e2-bf5f-4254-a8ce-1f13cc78fb3f99',
          },
        ],
        disabled: false,
      },
    ];
  }

  static get productLineEmptyItemQueryResult() {
    return [
      {
        attributeSets: {
          mepInformation: {
            data: {
              module: 'Piping',
              productLine: 'Danfoss',
            },
          },
          item: null,
        },
        id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId,
      },
    ];
  }

  static get productLineEmptyIdQueryResult() {
    return [
      {
        ...this.testProductLine,
        id: '',
      },
    ];
  }

  static get manufacturerEmptyItemQueryResult() {
    return [
      {
        ...this.testManufacturer,
        attributeSets: {
          item: undefined,
        },
      },
    ];
  }

  static get manufacturerEmptyIdQueryResult() {
    return [
      {
        ...this.testManufacturer,
        id: '',
      },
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
          subcategory: 'STANDARD',
        },
      },
      catalogArticle: {
        data: {
          angle: 90,
          internalLength1: 0,
          internalLength2: 0,
          connectionType2: 28,
          diameter2: 12,
          diameter2Description: '12',
          length2: 15,
          externalLength2: 16,
          outerDiameter2: 0,
          outerDiameterLength2: 0,
          connectionType1: 28,
          diameter1: 12,
          diameter1Description: '12',
          length1: 15,
          externalLength1: 16,
          outerDiameter1: 0,
          outerDiameterLength1: 0,
          bodyOuterDiameter: 0,
          insulationThickness: 0,
          articleProviderName: 'test',
          nullProperty: null,
          undefinedProperty: undefined,
          emptyStringProperty: '',
          etimArticleClass: 'EC003024',
          gtin: '4021343326127',
          manufacturerArtNo: '124002A12',
          manufacturerUrl: 'https://www.sanha.com/en/about-sanha/downloads/brochures/',
          runner: 0,
          source: 0,
          subcategory: 'STANDARD',
          type: '90° Bend F/F',
          language: 'EN-EN',
          productSeries: 'FF',
          normId: 0,
        },
      },
    },
  };

  private static readonly testManufacturer = {
    attributeSets: {
      mepInformation: {
        data: {
          gln: '5790001082253',
          provider: 'Danfoss',
        },
      },
      item: {
        data: {
          description: 'Danfoss',
          name: 'Danfoss',
          title: 'Danfoss',
        },
      },
    },
    id: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
  };

  private static readonly testProductLine = {
    attributeSets: {
      mepInformation: {
        data: {
          module: 'Piping',
          productLine: 'Danfoss',
        },
      },
      item: {
        data: {
          description: 'Piping',
          manufacturer: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
          name: 'Danfoss',
          title: 'Danfoss',
        },
      },
    },
    id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId,
  };

  private static readonly testManufacturerAndProductLine = {
    id: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
    name: 'Danfoss',
    productLineList: [
      {
        id: DataAccessMSDSServiceMocks.danfossProductLineTrimbeId,
        name: 'Danfoss',
        manufacturerId: DataAccessMSDSServiceMocks.danfossManufacturerTrimbeId,
      },
    ],
    categories: new Set<string>(),
    disabled: false,
  };
}
