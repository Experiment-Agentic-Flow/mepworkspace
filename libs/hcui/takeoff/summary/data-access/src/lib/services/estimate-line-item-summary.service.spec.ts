import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import $ from 'jquery';
import { of } from 'rxjs';

import { SummaryGridLoadSuccess } from '../+state/summary.actions';
import { SummaryFacade } from '../+state/summary.facade';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { SummaryNotification } from '../models/summary-notification-model';
import { EstimateLineItemSummaryService } from './estimate-line-item-summary.service';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

describe('Estimate Line Item Summary Service', () => {
  const getStore = (options: any) => {
    const store = new CustomStore(options);
    const deferred = $.Deferred();
    const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
      deferred.resolve(value)
    );
    store.load = (): any => {
      return deferred.promise();
    };

    return store;
  };

  const options: AspNetData.Options = {
    key: 'id',
    onBeforeSend: (method: any, options: any) => {},
    loadUrl: `summaryURI`,
    errorHandler: (error) => {},
  };

  const summaryFacadeStub = {
    arePricingUpdateItemsFiltered$: of(false),
    areMissingPriceItemsFiltered$: of(false),
    areMissingLaborItemsFiltered$: of(false),
    priceUpdateEstimateLineItems$: of(<any[]>[]),
  };

  beforeEach(() => {
    const logsFacadeStub = <any>{
      saveLog() {},
    };
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateLineItemSummaryService,
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateLineItemSummaryService);
    expect(subject).toBeTruthy();
  });

  describe('getDataSourceConfiguration', () => {
    it('should validate that an authorization token has been specified', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() =>
        estimateLineItemSummaryService.getDataSourceConfiguration({ estimateId: 'estimate-id', authorizationToken: '' })
      ).toThrow();
    });

    it('should validate that an estimate id has been specified', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() =>
        estimateLineItemSummaryService.getDataSourceConfiguration({ estimateId: '', authorizationToken: 'token' })
      ).toThrow();
    });

    it('should setup datasource for the estimate line item summary', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const result: any = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
      });

      expect(result.dataSource.key()).toEqual('id');
      result.dataSource.load().done((result) => expect(result[0].id).toEqual(123));
    });

    it('should be configured to load summary view of estimate line items for the specified estimate', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const datasourceConfig = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: '1',
        authorizationToken: 'token',
      });

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      expect(createStoreSpy.calls.first().args[0].loadUrl).toEqual(`${estimateLineItemURI}/summary/1`);

      expect(datasourceConfig.dataSource.filter()).toEqual(['estimateId', '=', '1']);
    });

    it('should be configured to update the summary estimate line items', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      estimateLineItemSummaryService.getDataSourceConfiguration({ estimateId: '1', authorizationToken: 'token' });

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      expect(createStoreSpy.calls.first().args[0].updateUrl).toEqual(
        `${estimateLineItemURI}/v2/estimatelineitem/records`
      );
    });

    it('should be configured to dispatch an action to flag that the summary grid has loaded', async () => {
      const store = TestBed.inject(MockStore);
      store.dispatch = jasmine.createSpy('dispatch');

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const config = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: '1',
        authorizationToken: 'token',
      });
      await config.dataSource.load();

      expect(store.dispatch).toHaveBeenCalledWith(new SummaryGridLoadSuccess());
    });
  });

  describe('getNotifications', () => {
    it('should succesfully retrieve notifications from the EstimateLineItem API', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';

      let data: SummaryNotification;
      subject.getNotifications(estimateId).subscribe((notifications) => (data = notifications));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/summary/records/notifications?estimateID=' + estimateId;
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      const resultToReturn = <any>{
        missingLaborCount: 20,
        missingNetPriceCount: 30,
      };

      testRequest.flush(resultToReturn);
      expect(data).toEqual(resultToReturn);
    });
  });

  describe('quoteExists', () => {
    it('should check quote name exists', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';
      const quoteName = 'Quote name';

      let data = null;
      subject.quoteExists(estimateId, quoteName).subscribe((quoteExists) => (data = quoteExists));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI + '/quote/records/quoteExists?estimateID=' + estimateId + '&quoteName=Quote%20name';
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      testRequest.flush('true');
      expect(data).toBeTruthy();
    });
  });

  describe('createAndSendQuote', () => {
    it('should call httpClient get with correct URL', () => {
      const estimateLineItem: QuoteCreateRequestModel = <any>{};
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      subject.createAndSendQuote(estimateLineItem).subscribe();
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/quote/records';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('onBeforeSend', () => {
    it('should amend token on header before making request', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
      });
      const beforeSendOptions = { headers: <any>{} };
      createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

      expect(beforeSendOptions.headers.Authorization).toEqual('Bearer token');
    });

    it('should make the load request with rollup keys', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
      });
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const beforeSendOptions = { headers: <any>{}, url: estimateLineItemURI };
      createStoreSpy.calls.first().args[0].onBeforeSend('load', beforeSendOptions);

      expect(beforeSendOptions.url).toEqual(
        `${estimateLineItemURI}?rollUpKeys=${JSON.stringify(['itemId', 'sizeString', 'replacedId'])}`
      );
    });

    it('should make the load request with group keys for roll up items', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        groupKeys: ['manufacturer', 'material'],
      });
      const beforeSendOptions = { headers: <any>{}, url: estimateLineItemURI };
      createStoreSpy.calls.first().args[0].onBeforeSend('load', beforeSendOptions);

      expect(beforeSendOptions.url).toEqual(
        `${estimateLineItemURI}?rollUpKeys=${JSON.stringify([
          'itemId',
          'sizeString',
          'replacedId',
          'manufacturer',
          'material',
        ])}`
      );
    });
  });

  it('should handle all request error', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
    const logsFacade = TestBed.inject(LogsFacade);

    const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
    spyOn(logsFacade, 'saveLog');

    estimateLineItemSummaryService.getDataSourceConfiguration({
      estimateId: 'estimate-id',
      authorizationToken: 'token',
    });
    createStoreSpy.calls.first().args[0].errorHandler(<any>{ message: 'error' });

    expect(logsFacade.saveLog).toHaveBeenCalledWith('There was an issue with the request: error', 'error');
  });

  describe('getEstimateLineItemsForPriceUpdate', () => {
    it('should get the estimate line items for price update', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';
      const catalogs = ['luckins', 'luckinsIGH'];

      let data: EstimateLineItemPriceUpdate[];
      subject
        .getEstimateLineItemsForPriceUpdate(estimateId, catalogs)
        .subscribe((estimateLineItems) => (data = estimateLineItems));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = `${estimateLineItemURI}/summary/priceupdate?estimateID=${estimateId}&catalogs=${JSON.stringify(
        catalogs
      )}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      const resultToReturn: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          sizeString: '1',
          unitPrice: 20,
        },
        {
          itemId: '2',
          catalog: 'luckinsIGH',
          labor: 20,
          sizeString: '2',
          unitPrice: 30,
        },
      ];

      testRequest.flush(resultToReturn);
      expect(data).toEqual(resultToReturn);
    });
  });

  describe('getSummary()', () => {
    it('should get a list of estimates line item grouped by itemId and sizeString', () => {
      const estimateId = 'estimateId';
      const rollUpKeys = ['itemId', 'sizeString', 'replacedId'];

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      subject.getSummary(estimateId).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(
        `${estimateLineItemURI}/summary/` + estimateId + `?rollUpKeys=${JSON.stringify([...rollUpKeys])}`
      );
      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(
        `${estimateLineItemURI}/summary/` + estimateId + `?rollUpKeys=${JSON.stringify([...rollUpKeys])}`
      );
    });
  });

  describe('applyEstimateLineItemsForPriceUpdate', () => {
    it('should call httpClient with correct URL', () => {
      const updates: EstimateLineItemPriceUpdate[] = <any>[{}];
      const estimateId = 'estimate-id';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      subject.applyEstimateLineItemsForPriceUpdate(estimateId, updates).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/summary/priceupdate/' + estimateId;
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('getOriginalItemDetails', () => {
    it('should retrieve original item details by replace id', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const replaceId = 'replace-id-1';

      let data: ReplacedItemDetail;
      subject.getReplacedItemDetail(replaceId).subscribe((details) => (data = details));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = `${estimateLineItemURI}/ReplacedItemDetail/${replaceId}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      const resultToReturn = {
        catalogNumber: 'catalog-number-1',
        itemDescription: 'item-description-1',
        manufacturer: 'manufacturer-1',
        sizeString: 'size-string-1',
      } as ReplacedItemDetail;

      testRequest.flush(resultToReturn);
      expect(data).toEqual(resultToReturn);
    });
  });

  describe('manufacturerPricingUpdate', () => {
    [true, false].forEach((acceptMockPriceUpdates) => {
      it('should call httpClient get with correct URL', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

        subject.manufacturerPricingUpdate('groupId', 'estimateId', acceptMockPriceUpdates).subscribe();
        const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
        const expectedUrl = estimateLineItemURI + '/price/applymanufacturerupdates';
        const request = httpTestingController.expectOne(expectedUrl);
        expect(request.request.method).toEqual('POST');
        expect(request.request.headers.get('isMock')).toEqual(acceptMockPriceUpdates.toString());
      });
    });
  });

  describe('updateManufacturerPrices', () => {
    it('should call httpClient get with correct URL', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const manufacturerPrices = [{ itemId: '1', unitPrice: 10 }];

      subject.updateManufacturerPrices(manufacturerPrices).subscribe();
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/price/updatemanufacturerprices';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(manufacturerPrices);
    });
  });
});
