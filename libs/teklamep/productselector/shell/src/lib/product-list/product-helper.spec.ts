/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ProductHelper } from './product-helper';
import { DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductListMocks } from './product-list.mocks';
import { using } from 'jasmine-test-cases';
import { stringEmpty, noPropValue, ConnectionType, ControlType } from '@hcworkspace/teklamep/productselector/util';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { of } from 'rxjs/internal/observable/of';
import { cold } from 'jasmine-marbles';

describe('ProductListHelper', () => {
  let dataService: DataAccessMsdsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TeklamepSharedLoadingScreenModule],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: '',
        },
      ],
    }).compileComponents();
    dataService = TestBed.inject(DataAccessMsdsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('parseEntities without manufacturer list', () => {
    const result = ProductHelper.parseEntities([ProductListMocks.componentResults], undefined, dataService);
    expect(result).toEqual(ProductListMocks.expectedResultForComponentResultsWithData);
  });

  using
    .cases(
      [ProductListMocks.componentResults, ProductListMocks.manufacturersList, 'pump', null, null],
      [
        ProductListMocks.componentResultsWithValidCategory,
        ProductListMocks.manufacturersList,
        OpenMode.ForPumps,
        'manufacturer',
        ProductListMocks.parsedProduct,
      ],
      [
        ProductListMocks.componentResultsWithValidCategory,
        ProductListMocks.manufacturersList,
        OpenMode.ForValves,
        'manufacturer',
        null,
      ],
      [
        ProductListMocks.componentResultsWithValidCategory,
        ProductListMocks.manufacturersList,
        OpenMode.ForPumps,
        null,
        null,
      ],
      [
        ProductListMocks.componentResultWithNullManufacturerId,
        ProductListMocks.manufacturersList,
        OpenMode.ForPumps,
        null,
        null,
      ],
      [undefined, ProductListMocks.manufacturersList, OpenMode.ForPumps, null, null],
      [null, ProductListMocks.manufacturersList, OpenMode.ForValves, null, null]
    )
    .it('parseEditProduct ', (queryResult, manufacturerList, openMode, returnedManufacturer, expectedResult) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(openMode);
      spyOn(dataService, 'getManufacturerById').and.returnValue(of(returnedManufacturer));

      const result = ProductHelper.parseEditProduct(queryResult, manufacturerList, dataService);

      expect(result).toBeObservable(cold('(a|)', { a: expectedResult }));
    });

  it('parseEntities with manufacturer list', () => {
    const result = ProductHelper.parseEntities(
      ProductListMocks.manufacturerQueryResult,
      [
        {
          name: 'Danfoss',
          id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
          productLineList: [],
          categories: new Set<string>(),
          disabled: false,
        },
        {
          name: 'IMI Hydronic Engineering',
          id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
          productLineList: [],
          categories: new Set<string>(),
          disabled: false,
        },
      ],
      dataService
    );
    expect(result).toEqual(ProductListMocks.expectedResultForManufacturerQueryResult);
  });

  using
    .cases(
      ['12', '12 mm'],
      ["12''", '12 in'],
      ['DN12', 'DN 12'],
      [undefined, noPropValue],
      [stringEmpty, noPropValue],
      [noPropValue, noPropValue]
    )
    .it('set diameter display value', (inputData, expectedResult) => {
      expect((ProductHelper as any).setDisplayDiameter(inputData)).toEqual(expectedResult);
    });

  using
    .cases(
      ['-', 'unknown', undefined, undefined, 0, 0],
      ['-', 'defaultValue', { defaultValue: 'defaultValue' }, undefined, 1, 1],
      [2, 'Socket', { enumTypeOf: ConnectionType }, undefined, 1, 1],
      ['2', 'Socket', { enumTypeOf: ConnectionType }, undefined, 1, 1],
      [2, 'Wheel', { enumTypeOf: ControlType }, undefined, 1, 1],
      ['2', 'Wheel', { enumTypeOf: ControlType }, undefined, 1, 1],
      ['2', '2 mm', { diameterType: true }, undefined, 1, 1],
      ["2''", '2 in', { diameterType: true }, undefined, 1, 1],
      [100, '100', undefined, undefined, 1, 0],
      ['100', '100', undefined, undefined, 1, 0],

      [2, 'SocketaddedValue', { enumTypeOf: ConnectionType }, { value: 'addedValue', frontPosition: false }, 1, 1],
      ['2', '2 mmaddedValue', { diameterType: true }, { value: 'addedValue', frontPosition: false }, 1, 1],
      ['100', '100addedValue', undefined, { value: 'addedValue', frontPosition: false }, 1, 0],
      ['100', 'addedValue100', undefined, { value: 'addedValue', frontPosition: true }, 1, 0]
    )
    .it(
      'get parsed product property',
      (jsonReturnValue, expectedValue, propertyOptions, additionalString, callCombineMethod, callEvaluateMethod) => {
        spyOn(dataService, 'getJsonProperty').and.returnValue(jsonReturnValue);
        spyOn(ProductHelper as any, 'combineStrings').and.callThrough();
        spyOn(ProductHelper as any, 'evaluatePropertyOption').and.callThrough();

        const parsedProperty = (ProductHelper as any).getParsedProductProperty(
          dataService,
          undefined,
          '',
          propertyOptions,
          additionalString
        );

        expect(parsedProperty).toEqual(expectedValue);
        expect((ProductHelper as any).combineStrings).toHaveBeenCalledTimes(callCombineMethod);
        expect((ProductHelper as any).evaluatePropertyOption).toHaveBeenCalledTimes(callEvaluateMethod);
      }
    );
});
