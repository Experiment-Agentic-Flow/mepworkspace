/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed } from '@angular/core/testing';
import { DataAccessMsdsService } from './data-access-msds.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { hot, cold } from '@nrwl/nx/testing';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';

describe('DataAccessMsdsService', () => {
  let service: DataAccessMsdsService;
  let httpClient: HttpClient;

  const getterFunction = (param: any) => {
    return of(param);
  };

  const componentJsonResult = {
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
  const getCollectionListResult = [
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

  const manufacturerQueryResult = [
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

  const mapManufacturerResult = [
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

  const productLineQueryResult = [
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

  const mapProductLineResult = [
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

  const sheetQueryResult = [
    {
      id: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
      'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
    }
  ];
  const getManufacturersAndProductLinesResult = [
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
    }
  ];

  const diametersQueryResult = [
    {
      'attributeSets.catalogArticle.data.Diameter1': 48.3,
      id: 'fc9eb459-b5ad-430a-abd4-6db97d1c19a4',
      'item.data.category': 'THREEWAYVALVE',
      'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
      ' item.data.productLine': '18c3912b-e437-41d2-8566-5e6d654ee1df'
    },
    {
      'attributeSets.catalogArticle.data.Diameter1': 20,
      id: 'fc9eb459-b5ad-430a-abd4-6db97d1c1934',
      'item.data.category': 'THREEWAYVALVE',
      'item.data.manufacturer': '610d77e2-bf5f-4254-a8ce-1f13cc78fb3f99',
      'item.data.productLine': '18c3912b-e437-41d2-8566-5e6d6543ee1df'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataAccessMsdsService]
    });

    service = TestBed.get(DataAccessMsdsService);
    httpClient = TestBed.get(HttpClient);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  using
    .cases(
      [
        ['generic'],
        ['danfoss'],
        0,
        undefined,
        'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list?CurrentPage=1&&ItemsOnPage=500&&Filters=(item.data.manufacturer%3D%22generic%22)%26%26(item.data.category%3D%22danfoss%22)'
      ],
      [
        undefined,
        ['danfoss'],
        25,
        undefined,
        'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list?CurrentPage=1&&ItemsOnPage=500&&Filters=attributeSets.catalogArticle.data.Diameter1%3D25%26%26(item.data.category%3D%22danfoss%22)'
      ],
      [
        ['generic'],
        undefined,
        25,
        'ge',
        'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list?CurrentPage=1&&ItemsOnPage=500&&Filters=attributeSets.catalogArticle.data.Diameter1%3D25%26%26(item.data.manufacturer%3D%22generic%22)'
      ],
      [
        undefined,
        undefined,
        0,
        undefined,
        'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list'
      ],
      [
        ['generic', 'spirax'],
        ['valve', 'ballValve'],
        0,
        'Spirax',
        'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list?CurrentPage=1&&ItemsOnPage=500&&Filters=(item.data.manufacturer%3D%22generic%22%7C%7Citem.data.manufacturer%3D%22spirax%22)%26%26(item.data.category%3D%22valve%22%7C%7Citem.data.category%3D%22ballValve%22)&SearchTerm=Spirax'
      ]
    )
    .it(
      'productsUrl ',
      (
        manufacturers: string[],
        categories: string[],
        diameter: number,
        searchedWord: string,
        expectedUrl
      ) => {
        expect(
          service.productsUrl(manufacturers, categories, diameter, searchedWord)
        ).toEqual(expectedUrl);
      }
    );

  it('getProductList', () => {
    spyOn(service as any, 'getBatchData').and.returnValue(
      hot('(a|)', { a: productLineQueryResult })
    );
    expect(
      service.getProductList(['generic'], ['danfoss'], 25, '')
    ).toBeObservable(hot('(a|)', { a: productLineQueryResult }));
  });

  using
    .cases(
      [undefined, undefined],
      [['bend'], ['generic']],
      [['bend'], undefined],
      [undefined, ['generic']]
    )
    .it('getDiameters', (categories, manufacturers) => {
      spyOn(service as any, 'getBatchData').and.returnValue(
        hot('(a|)', { a: diametersQueryResult })
      );
      expect(service.getDiameters(categories, manufacturers)).toBeObservable(
        hot('(a|)', { a: diametersQueryResult })
      );
    });

  using
    .cases(
      [sheetQueryResult, getManufacturersAndProductLinesResult, 'piping', ['']],
      [[], [], '', ['Generic']],
      [[], [], undefined, undefined],
      [[], [], 'piping', undefined]
    )
    .it(
      'getManufacturersAndProductLines',
      (actualSheetQueryResult, expectedResult, discipline, fitting) => {
        spyOn(service as any, 'getBatchData').and.returnValues(
          hot('(a|)', { a: actualSheetQueryResult }),
          hot('(a|)', { a: manufacturerQueryResult }),
          hot('(a|)', { a: productLineQueryResult })
        );

        expect(
          service.getManufacturersAndProductLines(discipline, fitting)
        ).toBeObservable(
          hot('(a|)', {
            a: expectedResult
          })
        );
      }
    );

  using
    .cases(
      [productLineQueryResult, mapProductLineResult],
      [undefined, []],
      [[], []]
    )
    .it('mapProductLines', (queryResult, expecetdProductLineList) => {
      spyOn(service as any, 'getJsonProperty').and.callThrough();

      const plsList = service.mapProductLines(queryResult);

      if (queryResult && queryResult.length > 1) {
        expect((service as any).getJsonProperty).toHaveBeenCalledTimes(
          manufacturerQueryResult.length * 4
        );
      } else {
        expect((service as any).getJsonProperty).not.toHaveBeenCalled();
        expect(plsList).toEqual(expecetdProductLineList);
      }
    });

  using
    .cases(
      [manufacturerQueryResult, mapManufacturerResult],
      [undefined, []],
      [[], []]
    )
    .it('mapManufacturers', (queryResult, expecetdManufacturersList) => {
      spyOn(service as any, 'getJsonProperty').and.callThrough();

      const manufacturerList = service.mapManufacturers(queryResult);

      if (queryResult && queryResult.length > 1) {
        expect((service as any).getJsonProperty).toHaveBeenCalledTimes(
          manufacturerQueryResult.length * 3
        );
      } else {
        expect((service as any).getJsonProperty).not.toHaveBeenCalled();
        expect(manufacturerList).toEqual(expecetdManufacturersList);
      }
    });

  it('getCollectionList', () => {
    spyOn(service as any, 'getBatchData').and.returnValue(
      cold('a', { a: getCollectionListResult })
    );

    expect(service.getCollectionList('bend', 'generic')).toBeObservable(
      hot('a', { a: getCollectionListResult })
    );
  });

  using
    .cases([undefined, 'generic'], ['bend', undefined])
    .it('getCollectionList - empty result', (fitting, pls) => {
      expect(service.getCollectionList(fitting, pls)).toBeObservable(hot('|'));
    });

  using
    .cases(
      ['attributeSets.item.data.category', 'BEND'],
      ['attributeSets.item.data.catalog', '-'],
      ['', '-'],
      [undefined, '-']
    )
    .it('getJsonProperty', (toRead, read) => {
      const result = service.getJsonProperty(componentJsonResult, toRead);

      expect(result).toBeDefined();
      expect(result).toBe(read);
    });

  using
    .cases([{ data: [] }, { data: [] }])
    .it('getBatchData', (firstObservable, secondObservable) => {
      spyOn(service as any, 'batchGet').and.returnValue(
        cold('(ab|)', { a: firstObservable, b: secondObservable })
      );

      expect((service as any).getBatchData('test')).toBeObservable(
        hot('(a|)', { a: [] })
      );
    });

  using.cases([{}], [{ nextParams: {} }]).it('batchGet', param => {
    expect((service as any).batchGet(getterFunction, param)).toBeObservable(
      hot('(a|)', { a: param })
    );
  });

  it('batchGet', () => {
    const param = { nextParams: { pageToken: 2 } };
    expect((service as any).batchGet(getterFunction, param)).toBeObservable(
      hot('(ab|)', {
        a: { nextParams: { pageToken: 2 } },
        b: { pageToken: 2 }
      })
    );
  });

  it('getOnePage', () => {
    spyOn(httpClient, 'get').and.returnValue(
      hot('a', { a: { data: ['1', '2'], moreItems: 1 } })
    );

    expect(
      (service as any).getOnePage({
        url: 'urlTest',
        http: httpClient,
        pageToken: 12,
        pageNumber: 1
      })
    ).toBeObservable(
      hot('a', {
        a: {
          data: ['1', '2'],
          nextParams: {
            url: 'urlTest',
            http: httpClient,
            pageToken: 1,
            pageNumber: 2
          }
        }
      })
    );
  });
});
