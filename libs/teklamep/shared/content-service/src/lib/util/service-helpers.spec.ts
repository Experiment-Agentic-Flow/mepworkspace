/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { of } from 'rxjs';
import { ViewBodyFilter } from '../models/body-filter-property';
import { using } from 'jasmine-test-cases';
import { ComponentBodyFilter } from '../models/component-filter-property';
import { ServiceHelper } from './service-helpers';

describe('ServiceHelper', () => {
  let helper: ServiceHelper;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ServiceHelper,
        {
          provide: 'topazV3ApiUrl',
          useValue: 'https://test.test',
        },{
        provide: 'predefinedServiceUrl',
        useValue: 'https://test.test',
      },
      ],
    });
    helper = TestBed.inject(ServiceHelper);
  });

  it('should be created', () => {
    expect(helper).toBeTruthy();
  });

  it('getComponentUrl', async () => {
    const componentId = 'componentId';
    const expectedResult = `${(helper as any).contentDiscoveryServiceBaseUrl}Components/${componentId}`;

    const result = helper.getComponentUrl(componentId);

    expect(result).toEqual(expectedResult);
  });

  it('getProductClassificationUrl', async () => {
    const classifyBy = 'classification';
    const expectedResult = `${
      (helper as any).viewServiceBaseUrl
    }ProductClassifications?ClassifyBy=${classifyBy}&pagination.pageSize=1000`;

    const result = helper.getProductClassificationUrl(classifyBy);

    expect(result).toEqual(expectedResult);
  });

  it('getComponentClassificationUrl', async () => {
    const classifyBy = 'classification';
    const viewId = 'viewIdTest';
    const expectedResult = `${
      (helper as any).viewServiceBaseUrl
    }ComponentViews/${viewId}/ComponentClassifications?ClassifyBy=${classifyBy}&pagination.pageSize=1000`;
    const result = helper.getComponentClassificationUrl(viewId, classifyBy);

    expect(result).toEqual(expectedResult);
  });

  it('getComponentsSearchUrl', async () => {
    const expectedResult = `${
      (helper as any).contentDiscoveryServiceBaseUrl
    }ComponentSearches?pagesize=100&pagenumber=1`;

    const result = helper.getComponentsSearchUrl();

    expect(result).toEqual(expectedResult);
  });

  it('getViewCreationUrl', async () => {
    const viewName = 'viewName';
    const expectedResult = `${(helper as any).viewServiceBaseUrl}ComponentViews?viewName=${viewName}`;
    const result = (helper as any).getViewCreationUrl(viewName);

    expect(result).toEqual(expectedResult);
  });

  it('getViewDeletionUrl', async () => {
    const viewId = 'viewId';
    const expectedResult = `${(helper as any).viewServiceBaseUrl}ComponentViews/${viewId}`;
    const result = helper.getViewDeletionUrl(viewId);

    expect(result).toEqual(expectedResult);
  });

  using
    .cases([['field1'], `field1`], [['field1', 'field2'], `field1,field2`])
    .it('getViewFiltersUrl', async (filterFields, fieldsQuery) => {
      const viewId = 'viewId';
      const expectedResult = `${
        (helper as any).viewServiceBaseUrl
      }ComponentViews/${viewId}/ComponentFilters?fields=${fieldsQuery}`;
      const result = helper.getViewFiltersUrl(viewId, filterFields);

      expect(result).toEqual(expectedResult);
    });

  it('getComponentsUrl', async () => {
    const viewId = 'viewId';
    const pageNumber = 1;
    const pageSize = 50;
    const expectedResult = `${
      (helper as any).viewServiceBaseUrl
    }ComponentViews/${viewId}/Components?pagination.pageSize=${pageSize}&pagination.pageNumber=${pageNumber}`;
    const result = helper.getComponentsUrl(viewId, pageNumber, pageSize);

    expect(result).toEqual(expectedResult);
  });

  it('getComponentsUrlWithDefaultParameters', async () => {
    const viewId = 'viewId';
    const pageSize = 100;
    const expectedResult = `${
      (helper as any).viewServiceBaseUrl
    }ComponentViews/${viewId}/Components?pagination.pageSize=${pageSize}&pagination.pageNumber=${
      (helper as any).firstPage
    }`;
    const result = helper.getComponentsUrl(viewId);

    expect(result).toEqual(expectedResult);
  });

  it('getFilesUrl', async () => {
    const fileIds = ['file1', 'file2'];
    const expectedResult = `${(helper as any).filesServiceBaseUrl}Files?FileIds=,${fileIds[0]},${fileIds[1]}`;
    const result = helper.getFilesUrl(fileIds);

    expect(result).toEqual(expectedResult);
  });

  it('composeViewName', async () => {
    const viewFilters: ViewBodyFilter[] = [
      { property: 'property1', values: ['prop1Value1'] },
      { property: 'property2', values: ['prop2Value1', 'prop2Value2'] },
    ];
    const expectedResult = '1978657680';
    const result = helper.composeViewName(viewFilters);

    expect(result).toEqual(expectedResult);

    const viewFilters2 = [...viewFilters];
    viewFilters2[0].values[0] = 'prop1Value2';
    const result2 = helper.composeViewName(viewFilters2);

    expect(result2).not.toEqual(expectedResult);
  });

  it('createViewBodyParameters', async () => {
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    const jsonString = JSON.stringify(viewBodyFilters[0]);

    const result = helper.createViewBodyParameters(viewBodyFilters);

    expect(result.includes(jsonString)).toBeTruthy();
  });

  it('createSearchBodyParameters', async () => {
    const searchValue = 'VeryLongAndUniqueSearchValue';
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    const jsonString = JSON.stringify(viewBodyFilters[0]);

    const result = helper.createSearchBodyParameters(searchValue, viewBodyFilters);

    expect(result.includes(jsonString)).toBeTruthy();
    expect(result.includes(searchValue)).toBeTruthy();
  });

  it('createComponentsBodyParameters', async () => {
    const componentsBodyFilters: ComponentBodyFilter[] = [
      {
        field: 'property',
        value: 'value',
        operand: 'operand',
      },
      {
        field: 'property2',
        value: 'value2',
        operand: 'operand2',
      },
    ];

    const jsonString1 = JSON.stringify(componentsBodyFilters[0]);
    const jsonString2 = JSON.stringify(componentsBodyFilters[1]);

    const result = helper.createComponentsBodyParameters(componentsBodyFilters);

    expect(result.includes(jsonString1)).toBeTruthy();
    expect(result.includes(jsonString2)).toBeTruthy();
  });

  it('createComponentsBodyParametersEmptyFilters', async () => {
    const componentsBodyFilters: ComponentBodyFilter[] = [{ field: 'Units', value: 'Metric', operand: 'eq' }];

    const jsonString = JSON.stringify(componentsBodyFilters[0]);

    const result = helper.createComponentsBodyParameters([]);

    expect(result.includes(jsonString)).toBeTruthy();
  });

  it('createComponentsBodyParametersInvalidFilters', async () => {
    const viewBodyFilters: ComponentBodyFilter[] = undefined;

    const result = helper.createComponentsBodyParameters(viewBodyFilters);

    expect(result).toEqual('');
  });

  it('httpGet', async () => {
    const url = 'testUrl';

    const spy = spyOn((helper as any).httpClient, 'get').and.callFake(() => {});

    helper.httpGet(url);

    expect(spy).toHaveBeenCalledWith(url);
  });

  it('httpPost', async () => {
    const url = 'testUrl';
    const bodyParameters = 'testBodyParameters';

    const spy = spyOn((helper as any).httpClient, 'post').and.callFake(() => {});

    helper.httpPost(url, bodyParameters);

    expect(spy).toHaveBeenCalled();
  });

  it('httpDelete', async () => {
    const url = 'testUrl';

    const spy = spyOn((helper as any).httpClient, 'delete').and.callFake(() => {});

    helper.httpDelete(url);

    expect(spy).toHaveBeenCalledWith(url);
  });

  it('getOnePage-Post', async () => {
    const url = 'testUrl.com?pageNumber=1';
    const expectedUrl = 'testUrl.com?pageNumber=2';
    const bodyParameters = 'testBodyParameters';
    const data = { totalPages: 3, items: ['item1', 'item2'] };

    const spy = spyOn(helper as any, 'httpPost').and.returnValue(of(data));

    const result = await helper.getOnePage({ url, bodyParameters, pageToken: false, pageNumber: 2 }).toPromise();

    expect(spy).toHaveBeenCalledWith(expectedUrl, bodyParameters);
    expect(result.data).toEqual(data.items);
    expect(result.nextParams.url).toEqual(expectedUrl);
    expect(result.nextParams.bodyParameters).toEqual(bodyParameters);
    expect(result.nextParams.pageToken).toEqual(true);
    expect(result.nextParams.pageNumber).toEqual(3);
  });

  it('getOnePage-Get', async () => {
    const url = 'testUrl.com?pageNumber=1';
    const expectedUrl = 'testUrl.com?pageNumber=2';
    const bodyParameters = undefined;
    const data = { totalPages: 3, items: ['item1', 'item2'] };

    const spy = spyOn(helper as any, 'httpGet').and.returnValue(of(data));

    const result = await helper.getOnePage({ url, bodyParameters, pageToken: false, pageNumber: 2 }).toPromise();

    expect(spy).toHaveBeenCalledWith(expectedUrl);
    expect(result.data).toEqual(data.items);
    expect(result.nextParams.url).toEqual(expectedUrl);
    expect(result.nextParams.bodyParameters).toEqual(bodyParameters);
    expect(result.nextParams.pageToken).toEqual(true);
    expect(result.nextParams.pageNumber).toEqual(3);
  });

  it('getOnePageUndefinedDataRetrieved', async () => {
    const url = 'testUrl.com?pageNumber=1';
    const expectedUrl = 'testUrl.com?pageNumber=2';
    const bodyParameters = 'testBodyParameters';

    const spy = spyOn(helper as any, 'httpPost').and.returnValue(of(undefined));

    const result = await helper.getOnePage({ url, bodyParameters, pageToken: false, pageNumber: 2 }).toPromise();

    expect(spy).toHaveBeenCalledWith(expectedUrl, bodyParameters);
    expect(result.data).toEqual([]);
    expect(result.nextParams.url).toEqual(expectedUrl);
    expect(result.nextParams.bodyParameters).toEqual(bodyParameters);
    expect(result.nextParams.pageToken).toEqual(false);
    expect(result.nextParams.pageNumber).toEqual(3);
  });

  it('batchGetJoinedRequests', async () => {
    const requests = [of('something'), of('something2')];
    const numberOfConcurrentRequests = 10;
    const data = { moreRequests: false };

    const spy = spyOn(helper as any, 'getJoinedRequests').and.returnValue(of(data));
    spyOn(helper as any, 'batchGetJoinedRequests').and.callThrough();

    const result = await helper.batchGetJoinedRequests(requests, numberOfConcurrentRequests).toPromise();

    expect(spy).toHaveBeenCalledWith(requests, numberOfConcurrentRequests);
    expect(helper.batchGetJoinedRequests).toHaveBeenCalledTimes(1);
  });

  it('batchGetJoinedRequestsRecursive', async () => {
    const requests = [of('something'), of('something2')];
    const numberOfConcurrentRequests = 10;
    let moreRequests = false;
    const dataFunction = () => {
      moreRequests = !moreRequests;
      return of({ moreRequests: moreRequests });
    };

    const spy = spyOn(helper as any, 'getJoinedRequests').and.callFake(dataFunction);
    spyOn(helper as any, 'batchGetJoinedRequests').and.callThrough();

    const result = await helper.batchGetJoinedRequests(requests, numberOfConcurrentRequests).toPromise();

    expect(spy).toHaveBeenCalledWith(requests, numberOfConcurrentRequests);
    expect(helper.batchGetJoinedRequests).toHaveBeenCalledTimes(2);
  });

  it('batchGet', async () => {
    const params = 'testparams';
    const data = { nextParams: { pageToken: false } };

    const spy = spyOn(helper as any, 'getOnePage').and.returnValue(of(data));
    spyOn(helper as any, 'batchGet').and.callThrough();

    const result = await helper.batchGet(params).toPromise();

    expect(spy).toHaveBeenCalledWith(params);
    expect(helper.batchGet).toHaveBeenCalledTimes(1);
  });

  it('batchGetRecursive', async () => {
    const params = 'testparams';
    let token = false;
    const dataFunction = () => {
      token = !token;
      return of({ nextParams: { pageToken: token } });
    };

    const spy = spyOn(helper, 'getOnePage').and.callFake(dataFunction);
    spyOn(helper, 'batchGet').and.callThrough();

    await helper.batchGet(params).toPromise();

    expect(spy).toHaveBeenCalledTimes(2);
    expect(helper.batchGet).toHaveBeenCalledTimes(2);
  });

  it('getBatchDataNullData', async () => {
    const url = 'testUrl';
    const bodyParameters = 'bodyParameters';
    const data = { data: null };

    const spy = spyOn(helper, 'batchGet').and.returnValue(of(data, data));

    const result = await helper
      .getBatchData(
        helper.batchGet({
          url,
          bodyParameters,
          pageToken: false,
          pageNumber: 1,
        })
      )
      .toPromise();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(result).toEqual(null);
  });

  it('getBatchData', async () => {
    const url = 'testUrl';
    const bodyParameters = 'bodyParameters';
    const testData = 'testData';
    const data = { data: [testData] };

    const spy = spyOn(helper, 'batchGet').and.returnValue(of(data, data));

    const result = await helper
      .getBatchData(
        helper.batchGet({
          url,
          bodyParameters,
          pageToken: false,
          pageNumber: 1,
        })
      )
      .toPromise();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(result).toEqual([testData, testData]);
  });

  using
    .cases(
      [[of({ items: ['item1'] }), of({ items: ['item2'] })], ['item1', 'item2'], false],
      [
        [of({ items: ['item1'] }), of({ items: ['item2'] }), of({ items: ['item3'] }), of({ items: ['item4'] })],
        ['item1', 'item2'],
        true,
      ]
    )
    .it('getJoinedRequests', async (requests, expectedData, expectedMoreRequestsValue) => {
      const numberOfConcurrentReqeusts = 2;

      const result = await helper.getJoinedRequests(requests, numberOfConcurrentReqeusts).toPromise();

      expect(result).toEqual({ data: expectedData, moreRequests: expectedMoreRequestsValue });
    });
});
