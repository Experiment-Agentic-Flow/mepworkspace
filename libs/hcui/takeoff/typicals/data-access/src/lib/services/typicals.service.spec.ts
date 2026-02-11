

import { fakeAsync, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TypicalsService } from './typicals.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { of } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import CustomStore from 'devextreme/data/custom_store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/takeoff/typicals/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { EditTypicalRequest } from 'libs/hcui/takeoff/orchestrator/model/src/lib/models/edit-typical-request';

jest.mock('devextreme-aspnet-data-nojquery', () => ({
  createStore: jest.fn(),
}));

jest.mock('devextreme/data/data_source', () => {
  return jest.fn().mockImplementation((config) => {
    // Return a mock DataSource instance that exposes the config
    return {
      filter: () => config.filter,
      // Store the config for testing
      _config: config,
    };
  });
});

describe('TypicalsService', () => {
  const accessTokenValue = 'accessToken';

  beforeEach(() => {
    const estimatesApiStub = {
      selectedEstimateId$: of('123456'),
    };

    const authenticateApiStub = {
      accessToken$: of(accessTokenValue),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TypicalsService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useValue: 'http://estimate-line-item.com' },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
      ],
    });
  });

  it('should be created', () => {
    const service: TypicalsService = TestBed.inject(TypicalsService);
    expect(service).toBeTruthy();
  });

  it('should emit a true response when successfully fetched from API endpoint', fakeAsync(() => {
    const estimateLineItemURI = 'http://estimate-line-item.com';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: TypicalsService = TestBed.inject(TypicalsService);

    let response = [];
    subject.createTypical({ estimateId: '10', name: 'name' }).subscribe((r) => response.push(r));

    const req = httpTestingController.expectOne(`${estimateLineItemURI}/typicals`);
    req.flush(true);

    expect(response[0]).toBeDefined();
    expect(response[0]).toEqual(true);
    expect(req.request.method).toEqual('POST');
  }));

  it('should append token on header before making request', async () => {
    const getStore = (options) => new CustomStore(options);
    const options = {
      key: 'id',
      onBeforeSend: (method, options) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const typicalsService = TestBed.inject(TypicalsService);

    (AspNetData.createStore as jest.Mock).mockReturnValue(getStore(options));

    typicalsService.getDataSourceConfiguration(null);
    const beforeSendOptions = { headers: <any>{} };
    await (AspNetData.createStore as jest.Mock).mock.calls[0][0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
  });

  it('getDataSourceConfiguration should set the filter with estimateId and typical catalog', () => {
    const expectedFilterOptions = [
      ['estimateId', '=', '123456'],
      ['catalog', '=', Catalog.Typical],
    ];

    const typicalsService = TestBed.inject(TypicalsService);
    const result = typicalsService.getDataSourceConfiguration(null);

    expect(result).toBeDefined();
    expect(result.filter()).toEqual(expectedFilterOptions);
  });

  it('getDataSourceConfiguration should sort on itemDescription', () => {
    // Setup
    const typicalsService = TestBed.inject(TypicalsService);
    const result = typicalsService.getDataSourceConfiguration(null);

    expect(result).toBeDefined();

    // Access the postProcess function from the stored config
    const postProcessFn = result._config.postProcess;
    expect(postProcessFn).toBeDefined();

    // Test the sorting functionality
    const testData = [{ itemDescription: 'C' }, { itemDescription: 'A' }, { itemDescription: 'B' }];

    const sortedData = postProcessFn(testData);

    expect(sortedData).toEqual([{ itemDescription: 'A' }, { itemDescription: 'B' }, { itemDescription: 'C' }]);
  });

  it('should emit a true response when a typical exists', fakeAsync(() => {
    const estimateLineItemURI = 'http://estimate-line-item.com';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: TypicalsService = TestBed.inject(TypicalsService);
    const typicalData = { estimateId: '1012', name: 'room1' };

    let response = [];
    subject
      .checkIsExistingTypical({ estimateId: typicalData.estimateId, name: typicalData.name })
      .subscribe((r) => response.push(r));

    const req = httpTestingController.expectOne(
      `${estimateLineItemURI}/typicals/exists?name=${typicalData.name}&estimateId=${typicalData.estimateId}`
    );
    req.flush(true);

    expect(response[0]).toBeDefined();
    expect(response[0]).toEqual(true);
    expect(req.request.method).toEqual('GET');
  }));

  it('should emit a true response when successfully fetched from edit API endpoint', fakeAsync(() => {
    const estimateLineItemURI = 'http://estimate-line-item.com';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: TypicalsService = TestBed.inject(TypicalsService);

    let response = [];
    const typicalData: TypicalDefinition = {
      typicalHeaderId: '10',
      typicalHeaderName: 'name',
      categoryId: 'categoryId',
      categoryName: 'categoryName',
      items: [] as EstimateLineItem[],
      tags: [] as WbsTagForTypical[],
    };
    const editTypicalRequest: EditTypicalRequest = {
      editTypicalData: typicalData,
      estimateId: '123',
    }
    
    subject.editTypical(editTypicalRequest).subscribe((r) => response.push(r));

    const req = httpTestingController.expectOne(`${estimateLineItemURI}/typicals/edit`);
    req.flush(true);

    expect(response[0]).toBeDefined();
    expect(response[0]).toEqual(true);
    expect(req.request.method).toEqual('POST');
  }));

  it('should emit a true response when successfully fetched from addItems API endpoint', fakeAsync(() => {
    const estimateLineItemURI = 'http://estimate-line-item.com';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: TypicalsService = TestBed.inject(TypicalsService);

    let response = [];
    subject
      .addItemsToTypical({ typicalHeaderId: '10', typicalDefinitionIds: ['1', '2', '3']})
      .subscribe((r) => response.push(r));

    const req = httpTestingController.expectOne(`${estimateLineItemURI}/typicals/addItems`);
    req.flush(true);

    expect(response[0]).toBeDefined();
    expect(response[0]).toEqual(true);
    expect(req.request.method).toEqual('POST');
    expect(req.request.body).toEqual({ typicalHeaderId: '10', typicalDefinitionIds: ['1', '2', '3'], estimateId: '123456' });
  }));

  it('should fetch typical definition from API endpoint', fakeAsync(() => {
    const estimateLineItemURI = 'http://estimate-line-item.com';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: TypicalsService = TestBed.inject(TypicalsService);
    const estimateId = '123';
    const typicalHeaderId = '456';
    const expectedResponse: TypicalDefinition = {
      typicalHeaderId: '10',
      items: [] as EstimateLineItem[],
      tags: [] as WbsTagForTypical[],
      typicalHeaderName: 'typicalHeaderName',
      categoryId: 'categoryId',
      categoryName: 'categoryName',
    };

    let response: TypicalDefinition;
    subject.getTypicalDefinition(estimateId, typicalHeaderId).subscribe((r) => (response = r));

    const req = httpTestingController.expectOne(`${estimateLineItemURI}/typicals/${estimateId}/${typicalHeaderId}`);
    req.flush(expectedResponse);

    expect(response).toBeDefined();
    expect(response).toEqual(expectedResponse);
    expect(req.request.method).toEqual('GET');
  }));
});
