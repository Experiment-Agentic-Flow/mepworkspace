/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed } from '@angular/core/testing';
import { DataAccessMsdsService } from './data-access-msds.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { hot, cold } from '@nrwl/nx/testing';
import { using } from 'jasmine-test-cases';
import { of, EMPTY } from 'rxjs';
import { DataAccessMSDSServiceMocks } from './data-access-msds.service.mocks';
import { EType } from '../enums/eType';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';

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
        diameter: string,
        searchedWord: string,
        expectedUrl
      ) => {
        expect(
          service.productsUrl(manufacturers, categories, diameter, searchedWord)
        ).toEqual(expectedUrl);
      }
    );

  // using
  //   .cases(
  //     [undefined, undefined],
  //     [['bend'], ['generic']],
  //     [['bend'], undefined],
  //     [undefined, ['generic']]
  //   )
  //   .it('getDiameters', (categories, manufacturers) => {
  //     spyOn(service as any, 'getBatchData').and.returnValue(
  //       hot('(a|)', { a: DataAccessMSDSServiceMocks.diametersQueryResult })
  //     );

  //     spyOn(service, 'mapDiameters').and.returnValue(
  //       DataAccessMSDSServiceMocks.returnedDiametersQueryResult
  //     );
  //     expect(service.getDiameters(categories, manufacturers)).toBeObservable(
  //       hot('(a|)', {
  //         a: DataAccessMSDSServiceMocks.returnedDiametersQueryResult
  //       })
  //     );
  //   });

  it('getProductsWithPagination', () => {
    service = TestBed.get(DataAccessMsdsService);
    spyOn(service, 'productsUrl').and.returnValue('testUrl');
    spyOn(service as any, 'batchGetOnePage').and.returnValue(
      hot('(a|)', { a: DataAccessMSDSServiceMocks.componentResultsWithData })
    );

    expect(
      service.getProductListWithPagination(
        undefined,
        undefined,
        undefined,
        DataAccessMSDSServiceMocks.stringEmpty
      )
    ).toBeObservable(
      hot('(a|)', {
        a: DataAccessMSDSServiceMocks.resultGetProductListWithPagination
      })
    );

    expect((service as any).currentPage).toBe(2);
  });

  it('getProductsWithPagination', () => {
    service = TestBed.get(DataAccessMsdsService);
    spyOn(service, 'productsUrl').and.returnValue('testUrl');
    spyOn(service as any, 'batchGetOnePage').and.returnValue(
      hot('(a|)', { a: DataAccessMSDSServiceMocks.componentResultsWithData })
    );

    expect(
      service.getProductListWithPagination(
        ['bend'],
        ['generic'],
        '12',
        DataAccessMSDSServiceMocks.stringEmpty,
        true
      )
    ).toBeObservable(
      hot('(a|)', {
        a: DataAccessMSDSServiceMocks.resultGetProductListWithPagination
      })
    );
    expect((service as any).currentPage).toBe(1);
  });

  it('getProductsWithPagination with undefined batch data', () => {
    service = TestBed.get(DataAccessMsdsService);
    spyOn(service, 'productsUrl').and.returnValue('testUrl');
    spyOn(service as any, 'batchGetOnePage').and.returnValue(
      hot('(a|)', { a: undefined })
    );

    expect(
      service.getProductListWithPagination(
        ['bend'],
        ['generic'],
        '12',
        DataAccessMSDSServiceMocks.stringEmpty,
        true
      )
    ).toBeObservable(hot('(a|)', { a: { data: [], pageToken: false } }));
    expect((service as any).currentPage).toBe(1);
  });

  using
    .cases(
      [
        DataAccessMSDSServiceMocks.sheetQueryResult,
        DataAccessMSDSServiceMocks.getManufacturersAndProductLinesResult,
        'piping',
        [DataAccessMSDSServiceMocks.stringEmpty]
      ],
      [
        DataAccessMSDSServiceMocks.sheetWithMepInformationCategoryQueryResult,
        DataAccessMSDSServiceMocks.getManufacturersAndProductLinesWithCategoryResult,
        'piping',
        [DataAccessMSDSServiceMocks.stringEmpty]
      ],
      [[], [], DataAccessMSDSServiceMocks.stringEmpty, ['Generic']],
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

  it('getModelById', () => {
    spyOn((service as any).httpClient, 'get').and.returnValue(
      cold('a', { a: DataAccessMSDSServiceMocks.componentResultsWithData })
    );

    expect(
      (service as any).getModelById(
        DataAccessMSDSServiceMocks.productUrl,
        DataAccessMSDSServiceMocks.componentResultsWithData.data.id
      )
    ).toBeObservable(
      hot('a', { a: DataAccessMSDSServiceMocks.componentResultsWithData })
    );
  });

  using
    .cases(
      [DataAccessMSDSServiceMocks.productUrl, undefined],
      [DataAccessMSDSServiceMocks.productUrl, null],
      [
        DataAccessMSDSServiceMocks.productUrl,
        DataAccessMSDSServiceMocks.stringEmpty
      ],
      [undefined, DataAccessMSDSServiceMocks.trimbleId],
      [null, DataAccessMSDSServiceMocks.trimbleId],
      [
        DataAccessMSDSServiceMocks.stringEmpty,
        DataAccessMSDSServiceMocks.trimbleId
      ]
    )
    .it('getModelById', (modelUrl, trimbleId: string) => {
      spyOn((service as any).httpClient, 'get');

      expect((service as any).getModelById(modelUrl, trimbleId)).toBeObservable(
        hot('|')
      );
    });

  it('getProductById', () => {
    spyOn(service as any, 'getModelById');

    service.getProductById(DataAccessMSDSServiceMocks.trimbleId);

    expect((service as any).getModelById).toHaveBeenCalledWith(
      'Components',
      DataAccessMSDSServiceMocks.trimbleId
    );
  });

  it('getProductLineById', () => {
    spyOn(service as any, 'getModelById');

    service.getProductLineById(DataAccessMSDSServiceMocks.trimbleId);

    expect((service as any).getModelById).toHaveBeenCalledWith(
      'ProductLines',
      DataAccessMSDSServiceMocks.trimbleId
    );
  });

  it('getManufacturerById', () => {
    spyOn(service as any, 'getModelById');

    service.getManufacturerById(DataAccessMSDSServiceMocks.trimbleId);

    expect((service as any).getModelById).toHaveBeenCalledWith(
      'Manufacturers',
      DataAccessMSDSServiceMocks.trimbleId
    );
  });

  using
    .cases(
      ['attributeSets.item.data.category', 'BEND'],
      ['attributeSets.item.data.catalog', '-'],
      [DataAccessMSDSServiceMocks.stringEmpty, '-'],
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

  it('batchGetOnePage', () => {
    const param = { nextParams: { pageToken: 2 } };
    expect(
      (service as any).batchGetOnePage(getterFunction, param)
    ).toBeObservable(
      hot('(a|)', {
        a: { nextParams: { pageToken: 2 } }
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
        httpClient,
        httpGetWithBearer: (service as any).httpGetWithBearer,
        getHttpHeadersWithBearer: (service as any).getHttpHeadersWithBearer,
        pageToken: 12,
        pageNumber: 1
      })
    ).toBeObservable(
      hot('a', {
        a: {
          data: ['1', '2'],
          nextParams: {
            url: 'urlTest',
            httpClient,
            httpGetWithBearer: (service as any).httpGetWithBearer,
            getHttpHeadersWithBearer: (service as any).getHttpHeadersWithBearer,
            pageToken: 1,
            pageNumber: 2
          }
        }
      })
    );
  });

  it('getHttpHeadersWithBearer', () => {
    spyOnProperty(UserConfig, 'AccessToken').and.returnValue('accessTokenTest');
    const userConfigAccesToken = new HttpHeaders();
    userConfigAccesToken.set(
      'Authorization',
      `Bearer ${UserConfig.AccessToken}`
    );

    const resultHeaders = (service as any).getHttpHeadersWithBearer();

    expect(resultHeaders.lazyUpdate[0].name).toEqual('Authorization');
    expect(resultHeaders.lazyUpdate[0].value).toEqual(
      `Bearer ${UserConfig.AccessToken}`
    );
  });

  it('getHttpHeadersWithBearerUndefined', () => {
    spyOnProperty(UserConfig, 'AccessToken').and.returnValue(undefined);

    const userConfigAccesToken = new HttpHeaders();
    userConfigAccesToken.set(
      'Authorization',
      `Bearer ${UserConfig.AccessToken}`
    );

    const resultHeaders = (service as any).getHttpHeadersWithBearer();

    expect(resultHeaders.lazyUpdate).toEqual(null);
  });

  using
    .cases([EType.String, '-'], [EType.Number, NaN])
    .it('getNoPropertyValue', (type, expectedResult) => {
      expect((service as any).getNoPropertyValue(type)).toEqual(expectedResult);
    });

  using
    .cases(
      [DataAccessMSDSServiceMocks.stringEmpty, EMPTY, 0],
      ['Be', of(['Belimo']), 1]
    )
    .it(
      'getSuggestionsList',
      (searchedWord, suggestionsList, numberOfCalls) => {
        spyOn((service as any).httpClient, 'get').and.returnValue(
          suggestionsList
        );
        const result = service.getSuggestionsList(searchedWord);

        expect((service as any).httpClient.get).toHaveBeenCalledTimes(
          numberOfCalls
        );
        expect(result).toEqual(suggestionsList);
      }
    );

  // using
  //   .cases(
  //     [
  //       DataAccessMSDSServiceMocks.diametersQueryResult,
  //       DataAccessMSDSServiceMocks.returnedDiametersQueryResult
  //     ],
  //     [null, []]
  //   )
  //   .it('mapDiameters', (queryResult, expectedResult) => {
  //     expect(expectedResult).toEqual(service.mapDiameters(queryResult));
  //   });
});
