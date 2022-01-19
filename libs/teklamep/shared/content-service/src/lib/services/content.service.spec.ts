/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ContentService } from './content.service';
import { EMPTY, of } from 'rxjs';
import { ViewBodyFilter } from '../models/body-filter-property';
import { PropertyConstants } from '../util/property-constants';
import { PropertyMapping } from '../util/property-mapping';
import { using } from 'jasmine-test-cases';
import { ComponentBodyFilter } from '../models/component-filter-property';
import { EType } from '../enums/eType';
import { FileResponse } from '../models/file-response';

describe('ContentService', () => {
  let service: ContentService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentService,
        {
          provide: 'topazV3ApiUrl',
          useValue: 'https://test.test',
        },
      ],
    });
    service = TestBed.inject(ContentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getManufacturersAndProductLines', async () => {
    const manufacturers = ['manufacturer1', 'manufacturer2'];
    const manufacturersClassifications = {
      classifications: {
        items: manufacturers,
      },
    };

    spyOn(service, 'getProductClassifications').and.returnValue(of(manufacturersClassifications));

    const result = await service.getManufacturersAndProductLines('', ['bend', 'tee']).toPromise();

    expect(result.length).toEqual(2);
    expect(result[0].productLineList).toBeDefined();
    expect(result[1].productLineList).toBeDefined();
    expect(service.getProductClassifications).toHaveBeenCalledTimes(3);
  });

  using
    .cases(
      ['Piping', [], 'bend'],
      ['Piping', [], 'flowpath'],
      [
        'Ventilation',
        [
          {
            property: '',
            values: [],
          },
        ],
        'bend',
      ]
    )
    .it('getCollectionList', (discipline, shapeFilter, fitting) => {
      const productLine = 'productLine';

      const disciplineFilter: ViewBodyFilter = {
        property: PropertyConstants.TradeDisciplines,
        values: [discipline],
      };
      const fittingsFilter: ViewBodyFilter = {
        property: PropertyConstants.ProductType,
        values: PropertyMapping.ProductTypeNameMap.get(fitting),
      };
      const productLineFilter: ViewBodyFilter = {
        property: PropertyConstants.ProductLine,
        values: [productLine],
      };
      let expectedBodyFilters = [disciplineFilter, fittingsFilter, productLineFilter];
      expectedBodyFilters = [...expectedBodyFilters, ...shapeFilter];

      spyOn(service, 'getAllComponents').and.returnValue(EMPTY);

      service.getCollectionList(fitting, discipline, 'shape', productLine);

      expect(service.getAllComponents).toHaveBeenCalledTimes(1);
      expect(service.getAllComponents).toHaveBeenCalledWith(expectedBodyFilters);
    });

  it('getCollectionList - Flexible Bend', async () => {
    const productLine = 'productLine';

    const flexiblePipe = {
      id: 'someId',
      product: {
        name: 'Flexible Pipe',
      },
    };

    spyOn(service, 'getAllComponents').and.returnValue(of([flexiblePipe]));

    const result = await service.getCollectionList('bend', 'Piping', 'shape', productLine).toPromise();

    expect(service.getAllComponents).toHaveBeenCalledTimes(1);
    expect(result).toEqual([]);
  });

  it('getCollectionList - Not Flexible Bend', async () => {
    const productLine = 'productLine';

    const flexiblePipe = {
      id: 'someId',
      product: {
        name: 'Tee',
      },
    };

    spyOn(service, 'getAllComponents').and.returnValue(of([flexiblePipe]));

    const result = await service.getCollectionList('tee', 'Piping', 'shape', productLine).toPromise();

    expect(service.getAllComponents).toHaveBeenCalledTimes(1);
    expect(result).toEqual([flexiblePipe]);
  });

  it('getAllComponents', async () => {
    const viewData = {
      viewId: 'viewId',
    };
    const viewSummaryData = {
      viewId: 'viewId',
      itemCount: 1,
    };
    const resultData = {
      data: 'data',
    };

    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn(service as any, 'createViewBodyParameters').and.callFake(() => {});
    spyOn(service as any, 'getViewCreationUrl').and.callFake(() => {});
    spyOn(service as any, 'getViewSummaryUrl').and.callFake(() => {});
    spyOn((service as any).httpClient, 'post').and.returnValue(of(viewData));
    spyOn((service as any).httpClient, 'get').and.returnValue(of(viewSummaryData));
    spyOn(service as any, 'getComponentsUrl').and.callFake(() => {});
    spyOn(service as any, 'getBatchData').and.returnValue(of(resultData));
    spyOn(service as any, 'batchGetJoinedRequests').and.callFake(() => {});
    spyOn(service as any, 'httpGet').and.callFake(() => {});

    const result = await service.getAllComponents(viewBodyFilters).toPromise();

    expect((service as any).createViewBodyParameters).toHaveBeenCalledWith(viewBodyFilters);
    expect((service as any).getViewCreationUrl).toHaveBeenCalledTimes(1);
    expect((service as any).getViewSummaryUrl).toHaveBeenCalledTimes(1);
    expect((service as any).getComponentsUrl).toHaveBeenCalledTimes(1);
    expect((service as any).httpClient.post).toHaveBeenCalledTimes(1);
    expect((service as any).httpClient.get).toHaveBeenCalledTimes(1);
    expect((service as any).getBatchData).toHaveBeenCalledTimes(1);
    expect((service as any).httpGet).toHaveBeenCalledTimes(1);
    expect((service as any).batchGetJoinedRequests).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getProductClassifications', async () => {
    const classifyBy = 'testClassification';
    const resultData = 'someData';
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn(service as any, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).httpClient, 'post').and.returnValue(of(resultData));
    spyOn(service as any, 'getProductClassificationUrl').and.callFake(() => {});

    const result = await service.getProductClassifications(classifyBy, viewBodyFilters).toPromise();

    expect((service as any).createViewBodyParameters).toHaveBeenCalledWith(viewBodyFilters);
    expect((service as any).getProductClassificationUrl).toHaveBeenCalledWith(classifyBy);
    expect((service as any).httpClient.post).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getProductClassificationsWithDefaultBodyFilters', async () => {
    const classifyBy = 'testClassification';
    const resultData = 'someData';

    spyOn(service as any, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).httpClient, 'post').and.returnValue(of(resultData));
    spyOn(service as any, 'getProductClassificationUrl').and.callFake(() => {});

    const result = await service.getProductClassifications(classifyBy).toPromise();

    expect((service as any).createViewBodyParameters).toHaveBeenCalledWith([]);
    expect((service as any).getProductClassificationUrl).toHaveBeenCalledWith(classifyBy);
    expect((service as any).httpClient.post).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getProductById', async () => {
    const id = 'testId';

    const result = await service.getProductById(id).toPromise();

    expect(result).toBe(id);
  });

  it('getProductLineById', async () => {
    const id = 'testId';

    const result = await service.getProductLineById(id).toPromise();

    expect(result).toBe(id);
  });

  it('getManufacturerById', async () => {
    const id = 'testId';

    const result = await service.getManufacturerById(id).toPromise();

    expect(result).toBe(id);
  });

  it('getPaginatedDataByFilters', async () => {
    const viewData = {
      viewId: 'viewId',
    };
    const pageIndex = 1;
    const numberOfItemsOnPage = 10;
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    const componentsBodyFilters: ComponentBodyFilter[] = [];

    spyOn(service as any, 'createViewBodyParameters').and.callFake(() => {});
    spyOn(service as any, 'getViewCreationUrl').and.callFake(() => {});
    spyOn((service as any).httpClient, 'post').and.returnValue(of(viewData));
    spyOn(service as any, 'getComponentsUrl').and.callFake(() => {});

    await service
      .getPaginatedDataByFilters(viewBodyFilters, componentsBodyFilters, pageIndex, numberOfItemsOnPage)
      .toPromise();

    expect((service as any).createViewBodyParameters).toHaveBeenCalledWith(viewBodyFilters);
    expect((service as any).getViewCreationUrl).toHaveBeenCalledTimes(1);
    expect((service as any).getComponentsUrl).toHaveBeenCalledWith(viewData.viewId, pageIndex, numberOfItemsOnPage);
    expect((service as any).httpClient.post).toHaveBeenCalledTimes(2);
  });

  it('getFiles', async () => {
    const resultData: FileResponse = {
      itemCount: 1,
      items: [],
      missingCount: 0,
      requestCount: 1,
    };
    const fileIds = ['testClassification'];

    spyOn(service as any, 'getFilesUrl').and.callFake(() => {});
    spyOn((service as any).httpClient, 'get').and.returnValue(of(resultData));

    const result = await service.getFiles(fileIds).toPromise();

    expect((service as any).getFilesUrl).toHaveBeenCalledWith(fileIds);
    expect((service as any).httpClient.get).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getView', async () => {
    spyOn(service as any, 'createViewBodyParameters').and.callFake(() => {});
    spyOn(service as any, 'composeViewName').and.callFake(() => {});
    spyOn(service as any, 'getViewCreationUrl').and.callFake(() => {});
    spyOn((service as any).httpClient, 'post').and.callFake(() => {});

    service.getView([{ property: 'testProperty', values: ['value'] }]);

    expect((service as any).createViewBodyParameters).toHaveBeenCalledTimes(1);
    expect((service as any).composeViewName).toHaveBeenCalledTimes(1);
    expect((service as any).getViewCreationUrl).toHaveBeenCalledTimes(1);
    expect((service as any).httpClient.post).toHaveBeenCalledTimes(1);
  });

  using.cases([[]], [null]).it('getView - invalid parameters', (parameter) => {
    spyOn(service as any, 'createViewBodyParameters').and.callFake(() => {});
    spyOn(service as any, 'composeViewName').and.callFake(() => {});
    spyOn(service as any, 'getViewCreationUrl').and.callFake(() => {});
    spyOn((service as any).httpClient, 'post').and.callFake(() => {});

    service.getView(parameter);

    expect((service as any).createViewBodyParameters).toHaveBeenCalledTimes(0);
    expect((service as any).composeViewName).toHaveBeenCalledTimes(0);
    expect((service as any).getViewCreationUrl).toHaveBeenCalledTimes(0);
    expect((service as any).httpClient.post).toHaveBeenCalledTimes(0);
  });

  it('getViewFilters', async () => {
    spyOn(service as any, 'getView').and.returnValue(of({ viewId: 'someId' }));
    spyOn(service as any, 'getViewFiltersUrl').and.callFake(() => {});
    spyOn((service as any).httpClient, 'get').and.returnValue(of('something'));

    await service.getViewFilters([], ['requestedField']).toPromise();

    expect((service as any).getView).toHaveBeenCalledTimes(1);
    expect((service as any).getView).toHaveBeenCalledWith([]);
    expect((service as any).getViewFiltersUrl).toHaveBeenCalledTimes(1);
    expect((service as any).httpClient.get).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      ['attributeSets.item.category', 'BEND'],
      ['attributeSets.item.catalog', '-'],
      ['attributeSets.nullProperty', '-'],
      ['attributeSets.undefinedProperty', '-'],
      ['attributeSets.emptyProperty', '-'],
      ['', '-'],
      [undefined, '-']
    )
    .it('getJsonProperty', (toRead, read) => {
      const data = {
        attributeSets: {
          item: {
            category: 'BEND',
          },
          nullProperty: null,
          undefinedProperty: undefined,
          emptyProperty: '',
        },
      };
      const result = service.getJsonProperty(data, toRead);

      expect(result).toBeDefined();
      expect(result).toBe(read);
    });

  using.cases([EType.String, '-'], [EType.Number, NaN]).it('getNoPropertyValue', (type, expectedResult) => {
    expect((service as any).getNoPropertyValue(type)).toEqual(expectedResult);
  });

  it('deleteView', async () => {
    spyOn(service as any, 'getViewDeletionUrl').and.callFake(() => {});
    spyOn((service as any).httpClient, 'delete').and.callFake(() => {});

    service.deleteView();

    expect((service as any).getViewDeletionUrl).toHaveBeenCalledTimes(1);
    expect((service as any).httpClient.delete).toHaveBeenCalledTimes(1);
  });

  it('getProductClassificationUrl', async () => {
    const classifyBy = 'classification';
    const expectedResult = `${
      (service as any).viewServiceBaseUrl
    }ProductClassifications?ClassifyBy=${classifyBy}&pagination.pageSize=1000`;

    const result = (service as any).getProductClassificationUrl(classifyBy);

    expect(result).toEqual(expectedResult);
  });

  it('getViewCreationUrl', async () => {
    const viewName = 'viewName';
    const expectedResult = `${(service as any).viewServiceBaseUrl}ComponentViews?viewName=${viewName}`;
    const result = (service as any).getViewCreationUrl(viewName);

    expect(result).toEqual(expectedResult);
  });

  it('getViewCreationUrlDefaultViewName', async () => {
    const viewName = 'ContentUi';
    const expectedResult = `${(service as any).viewServiceBaseUrl}ComponentViews?viewName=${viewName}`;
    const result = (service as any).getViewCreationUrl();

    expect(result).toEqual(expectedResult);
  });

  it('getViewDeletionUrl', async () => {
    const viewId = 'viewId';
    const expectedResult = `${(service as any).viewServiceBaseUrl}ComponentViews/${viewId}`;
    const result = (service as any).getViewDeletionUrl(viewId);

    expect(result).toEqual(expectedResult);
  });

  using
    .cases([['field1'], `field1`], [['field1', 'field2'], `field1,field2`])
    .it('getViewFiltersUrl', async (filterFields, fieldsQuery) => {
      const viewId = 'viewId';
      const expectedResult = `${
        (service as any).viewServiceBaseUrl
      }ComponentViews/${viewId}/ComponentFilters?fields=${fieldsQuery}`;
      const result = (service as any).getViewFiltersUrl(viewId, filterFields);

      expect(result).toEqual(expectedResult);
    });

  it('getComponentsUrl', async () => {
    const viewId = 'viewId';
    const pageNumber = 1;
    const pageSize = 50;
    const expectedResult = `${
      (service as any).viewServiceBaseUrl
    }ComponentViews/${viewId}/Components?pagination.pageSize=${pageSize}&pagination.pageNumber=${pageNumber}`;
    const result = (service as any).getComponentsUrl(viewId, pageNumber, pageSize);

    expect(result).toEqual(expectedResult);
  });

  it('getViewSummaryUrl', async () => {
    const viewId = 'viewId';
    const expectedResult = `${(service as any).viewServiceBaseUrl}ComponentViews/${viewId}`;
    const result = (service as any).getViewSummaryUrl(viewId);

    expect(result).toEqual(expectedResult);
  });

  it('getComponentsUrlWithDefaultParameters', async () => {
    const viewId = 'viewId';
    const pageSize = 100;
    const expectedResult = `${
      (service as any).viewServiceBaseUrl
    }ComponentViews/${viewId}/Components?pagination.pageSize=${pageSize}&pagination.pageNumber=${
      (service as any).firstPage
    }`;
    const result = (service as any).getComponentsUrl(viewId);

    expect(result).toEqual(expectedResult);
  });

  it('getFilesUrl', async () => {
    const fileIds = ['file1', 'file2'];
    const expectedResult = `${(service as any).filesServiceBaseUrl}Files?FileIds=,${fileIds[0]},${fileIds[1]}`;
    const result = (service as any).getFilesUrl(fileIds);

    expect(result).toEqual(expectedResult);
  });

  it('composeViewName', async () => {
    const viewFilters: ViewBodyFilter[] = [
      { property: 'property1', values: ['prop1Value1'] },
      { property: 'property2', values: ['prop2Value1', 'prop2Value2'] },
    ];
    const expectedResult = '1972419121';
    const result = (service as any).composeViewName(viewFilters);

    expect(result).toEqual(expectedResult);

    const viewFilters2 = [...viewFilters];
    viewFilters2[0].values[0] = 'prop1Value2';
    const result2 = (service as any).composeViewName(viewFilters2);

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

    const result = (service as any).createViewBodyParameters(viewBodyFilters);

    expect(result.includes(jsonString)).toBeTruthy();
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

    const result = (service as any).createComponentsBodyParameters(componentsBodyFilters);

    expect(result.includes(jsonString1)).toBeTruthy();
    expect(result.includes(jsonString2)).toBeTruthy();
  });

  it('createComponentsBodyParametersEmptyFilters', async () => {
    const componentsBodyFilters: ComponentBodyFilter[] = [{ field: 'Units', value: 'Metric', operand: 'eq' }];

    const jsonString = JSON.stringify(componentsBodyFilters[0]);

    const result = (service as any).createComponentsBodyParameters([]);

    expect(result.includes(jsonString)).toBeTruthy();
  });

  it('createComponentsBodyParametersInvalidFilters', async () => {
    const viewBodyFilters: ViewBodyFilter[] = undefined;

    const result = (service as any).createComponentsBodyParameters(viewBodyFilters);

    expect(result).toEqual('');
  });

  it('httpGet', async () => {
    const url = 'testUrl';

    const spy = spyOn((service as any).httpClient, 'get').and.callFake(() => {});

    (service as any).httpGet(url);

    expect(spy).toHaveBeenCalledWith(url);
  });

  it('httpPost', async () => {
    const url = 'testUrl';
    const bodyParameters = 'testBodyParameters';

    const spy = spyOn((service as any).httpClient, 'post').and.callFake(() => {});

    (service as any).httpPost(url, bodyParameters);

    expect(spy).toHaveBeenCalledWith(url, bodyParameters);
  });

  it('getOnePage-Post', async () => {
    const url = 'testUrl.com?pageNumber=1';
    const expectedUrl = 'testUrl.com?pageNumber=2';
    const bodyParameters = 'testBodyParameters';
    const data = { totalPages: 3, items: ['item1', 'item2'] };

    const spy = spyOn(service as any, 'httpPost').and.returnValue(of(data));

    const result = await (service as any)
      .getOnePage({ url, bodyParameters, pageToken: false, pageNumber: 2 })
      .toPromise();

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

    const spy = spyOn(service as any, 'httpGet').and.returnValue(of(data));

    const result = await (service as any)
      .getOnePage({ url, bodyParameters, pageToken: false, pageNumber: 2 })
      .toPromise();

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

    const spy = spyOn(service as any, 'httpPost').and.returnValue(of(undefined));

    const result = await (service as any)
      .getOnePage({ url, bodyParameters, pageToken: false, pageNumber: 2 })
      .toPromise();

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

    const spy = spyOn(service as any, 'getJoinedRequests').and.returnValue(of(data));
    spyOn(service as any, 'batchGetJoinedRequests').and.callThrough();

    const result = await (service as any).batchGetJoinedRequests(requests, numberOfConcurrentRequests).toPromise();

    expect(spy).toHaveBeenCalledWith(requests, numberOfConcurrentRequests);
    expect((service as any).batchGetJoinedRequests).toHaveBeenCalledTimes(1);
  });

  it('batchGetJoinedRequestsRecursive', async () => {
    const requests = [of('something'), of('something2')];
    const numberOfConcurrentRequests = 10;
    let moreRequests = false;
    const dataFunction = () => {
      moreRequests = !moreRequests;
      return of({ moreRequests: moreRequests });
    };

    const spy = spyOn(service as any, 'getJoinedRequests').and.callFake(dataFunction);
    spyOn(service as any, 'batchGetJoinedRequests').and.callThrough();

    const result = await (service as any).batchGetJoinedRequests(requests, numberOfConcurrentRequests).toPromise();

    expect(spy).toHaveBeenCalledWith(requests, numberOfConcurrentRequests);
    expect((service as any).batchGetJoinedRequests).toHaveBeenCalledTimes(2);
  });

  it('batchGet', async () => {
    const params = 'testparams';
    const data = { nextParams: { pageToken: false } };

    const spy = spyOn(service as any, 'getOnePage').and.returnValue(of(data));
    spyOn(service as any, 'batchGet').and.callThrough();

    const result = await (service as any).batchGet(params).toPromise();

    expect(spy).toHaveBeenCalledWith(params);
    expect((service as any).batchGet).toHaveBeenCalledTimes(1);
  });

  it('batchGetRecursive', async () => {
    const params = 'testparams';
    let token = false;
    const dataFunction = () => {
      token = !token;
      return of({ nextParams: { pageToken: token } });
    };

    const spy = spyOn(service as any, 'getOnePage').and.callFake(dataFunction);
    spyOn(service as any, 'batchGet').and.callThrough();

    await (service as any).batchGet(params).toPromise();

    expect(spy).toHaveBeenCalledTimes(2);
    expect((service as any).batchGet).toHaveBeenCalledTimes(2);
  });

  it('getBatchDataNullData', async () => {
    const url = 'testUrl';
    const bodyParameters = 'bodyParameters';
    const data = { data: null };

    const spy = spyOn(service as any, 'batchGet').and.returnValue(of(data, data));

    const result = await (service as any)
      .getBatchData(
        (service as any).batchGet({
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

    const spy = spyOn(service as any, 'batchGet').and.returnValue(of(data, data));

    const result = await (service as any)
      .getBatchData(
        (service as any).batchGet({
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

      const result = await (service as any).getJoinedRequests(requests, numberOfConcurrentReqeusts).toPromise();

      expect(result).toEqual({ data: expectedData, moreRequests: expectedMoreRequestsValue });
    });
});
