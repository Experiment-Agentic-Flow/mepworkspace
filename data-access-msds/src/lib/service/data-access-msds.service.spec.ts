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
import { DataAccessMSDSServiceMocks } from './data-access-msds.service.mocks';

describe('DataAccessMsdsService', () => {
  let service: DataAccessMsdsService;
  let httpClient: HttpClient;

  const getterFunction = (param: any) => {
    return of(param);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DataAccessMsdsService,
        {
          provide: 'msdsApiUrl',
          useValue: DataAccessMSDSServiceMocks.mepSchemaBaseUrl
        }
      ]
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
        DataAccessMSDSServiceMocks.mepSchemaUrlGenericDanfoss
      ],
      [
        undefined,
        ['danfoss'],
        25,
        'danfoss ',
        DataAccessMSDSServiceMocks.mepSchemaUrlDanfossSearchTerm
      ],
      [
        ['generic'],
        undefined,
        25,
        'ge',
        DataAccessMSDSServiceMocks.mepSchemaUrlGeneric
      ],
      [
        undefined,
        undefined,
        0,
        undefined,
        DataAccessMSDSServiceMocks.mepSchemaComponentCollectionsBaseUrl
      ],
      [
        ['generic', 'spirax'],
        ['valve', 'ballValve'],
        0,
        'Spirax',
        DataAccessMSDSServiceMocks.mepSchemaUrlGenericValveSearchTerm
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
      hot('(a|)', { a: DataAccessMSDSServiceMocks.productLineQueryResult })
    );
    expect(
      service.getProductList(['generic'], ['danfoss'], 25, '')
    ).toBeObservable(
      hot('(a|)', { a: DataAccessMSDSServiceMocks.productLineQueryResult })
    );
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
        hot('(a|)', { a: DataAccessMSDSServiceMocks.diametersQueryResult })
      );
      expect(service.getDiameters(categories, manufacturers)).toBeObservable(
        hot('(a|)', { a: DataAccessMSDSServiceMocks.diametersQueryResult })
      );
    });

  using
    .cases(
      [
        DataAccessMSDSServiceMocks.sheetQueryResult,
        DataAccessMSDSServiceMocks.getManufacturersAndProductLinesResult,
        'piping',
        ['']
      ],
      [[], [], '', ['Generic']],
      [[], [], undefined, undefined],
      [[], [], 'piping', undefined]
    )
    .it(
      'getManufacturersAndProductLines',
      (actualSheetQueryResult, expectedResult, discipline, fitting) => {
        spyOn(service as any, 'getBatchData').and.returnValues(
          hot('(a|)', { a: actualSheetQueryResult }),
          hot('(a|)', {
            a: DataAccessMSDSServiceMocks.manufacturerQueryResult
          }),
          hot('(a|)', { a: DataAccessMSDSServiceMocks.productLineQueryResult })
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
      [
        DataAccessMSDSServiceMocks.productLineQueryResult,
        DataAccessMSDSServiceMocks.mapProductLineResult
      ],
      [undefined, []],
      [[], []]
    )
    .it('mapProductLines', (queryResult, expecetdProductLineList) => {
      spyOn(service as any, 'getJsonProperty').and.callThrough();

      const plsList = service.mapProductLines(queryResult);

      if (queryResult && queryResult.length > 1) {
        expect((service as any).getJsonProperty).toHaveBeenCalledTimes(
          DataAccessMSDSServiceMocks.manufacturerQueryResult.length * 4
        );
      } else {
        expect((service as any).getJsonProperty).not.toHaveBeenCalled();
        expect(plsList).toEqual(expecetdProductLineList);
      }
    });

  using
    .cases(
      [DataAccessMSDSServiceMocks.productLineEmptyItemQueryResult, 1],
      [DataAccessMSDSServiceMocks.productLineEmptyIdQueryResult, 4]
    )
    .it(
      'mapProductLinesIncompleteJson',
      (queryResult, calledGetJsonpropertyTimes) => {
        spyOn(service as any, 'getJsonProperty').and.callThrough();

        const expectedPlsList = [];
        const plsList = service.mapProductLines(queryResult);

        expect((service as any).getJsonProperty).toHaveBeenCalledTimes(
          calledGetJsonpropertyTimes
        );
        expect(plsList).toEqual(expectedPlsList);
      }
    );

  using
    .cases(
      [
        DataAccessMSDSServiceMocks.manufacturerQueryResult,
        DataAccessMSDSServiceMocks.mapManufacturerResult
      ],
      [undefined, []],
      [[], []]
    )
    .it('mapManufacturers', (queryResult, expecetdManufacturersList) => {
      spyOn(service as any, 'getJsonProperty').and.callThrough();

      const manufacturerList = service.mapManufacturers(queryResult);

      if (queryResult && queryResult.length > 1) {
        expect((service as any).getJsonProperty).toHaveBeenCalledTimes(
          DataAccessMSDSServiceMocks.manufacturerQueryResult.length * 3
        );
      } else {
        expect((service as any).getJsonProperty).not.toHaveBeenCalled();
        expect(manufacturerList).toEqual(expecetdManufacturersList);
      }
    });

  using
    .cases(
      [DataAccessMSDSServiceMocks.manufacturerEmptyItemQueryResult, 1],
      [DataAccessMSDSServiceMocks.manufacturerEmptyIdQueryResult, 3]
    )
    .it(
      'mapManufacturersIncompleteJson',
      (queryResult, calledGetJsonpropertyTimes) => {
        spyOn(service as any, 'getJsonProperty').and.callThrough();

        const expectedManufacturersList = [];
        const manufacturerList = service.mapManufacturers(queryResult);

        expect((service as any).getJsonProperty).toHaveBeenCalledTimes(
          calledGetJsonpropertyTimes
        );
        expect(manufacturerList).toEqual(expectedManufacturersList);
      }
    );

  it('getCollectionList', () => {
    spyOn(service as any, 'getBatchData').and.returnValue(
      cold('a', { a: DataAccessMSDSServiceMocks.getCollectionListResult })
    );

    expect(service.getCollectionList('bend', 'generic')).toBeObservable(
      hot('a', { a: DataAccessMSDSServiceMocks.getCollectionListResult })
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
      ['attributeSets.catalogArticle.data.NullProperty', '-'],
      ['attributeSets.catalogArticle.data.UndefinedProperty', '-'],
      ['attributeSets.catalogArticle.data.EmptyStringProperty', '-'],
      [undefined, '-']
    )
    .it('getJsonProperty', (toRead, read) => {
      const result = service.getJsonProperty(
        DataAccessMSDSServiceMocks.componentJsonResult,
        toRead
      );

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
