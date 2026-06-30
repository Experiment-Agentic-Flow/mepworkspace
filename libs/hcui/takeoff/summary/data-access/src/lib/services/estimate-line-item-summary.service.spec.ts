import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore, { GroupItem } from 'devextreme/data/custom_store';
import $ from 'jquery';
import { of } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SummaryGridLoadSuccess } from '../+state/summary.actions';
import { SummaryFacade } from '../+state/summary.facade';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { SummaryNotification } from '../models/summary-notification-model';
import { EstimateLineItemSummaryService } from './estimate-line-item-summary.service';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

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

  const accessTokenValue = 'accessToken';
  let authenticateApi: AuthenticateApi;

  beforeEach(() => {
    jest.resetAllMocks();

    const mepToastServiceStub = <any>{
      error() {},
    };

    authenticateApi = MockService(AuthenticateApi, {
      accessToken: signal(accessTokenValue),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateLineItemSummaryService,
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateLineItemSummaryService);
    expect(subject).toBeTruthy();
  });

  describe('getSummaryDataSource', () => {
    it('should validate that an estimate id has been specified', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      expect(() => estimateLineItemSummaryService.getSummaryDataSource('', signal([]))).toThrow(
        'Invalid options provided: estimate id was not provided!'
      );
    });

    it('should append authorization token on header before making request', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemSummaryService.getSummaryDataSource('1', signal([]));
      const beforeSendOptions = { headers: <any>{} };
      createStoreSpy.mock.calls[0][0].onBeforeSend(undefined, beforeSendOptions);

      expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
    });

    it('should append estimateId on options data before making update request', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemSummaryService.getSummaryDataSource('1', signal([]));
      const beforeSendOptions = { headers: <any>{}, data: { values: '{"netPrice":1}' } as any };
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

      expect(beforeSendOptions.data.estimateId).toEqual('1');
    });

    it('should setup datasource for the estimate line item summary', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      const dataSource: any = estimateLineItemSummaryService.getSummaryDataSource('estimate-id', signal([]));

      expect(dataSource.key()).toEqual('id');
      dataSource.load().done((result) => expect(result[0].id).toEqual(123));
    });

    it('should be configured to update the summary estimate line items', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemSummaryService.getSummaryDataSource('1', signal([]));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      expect(createStoreSpy.mock.calls[0][0].updateUrl).toEqual(`${estimateLineItemURI}/v2/estimatelineitem/records`);
    });

    it('should be configured to dispatch an action to flag that the summary grid has loaded', async () => {
      const store = TestBed.inject(MockStore);
      store.dispatch = jest.fn();

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      const dataSource = estimateLineItemSummaryService.getSummaryDataSource('1', signal([]));
      await dataSource.load();

      expect(store.dispatch).toHaveBeenCalledWith(new SummaryGridLoadSuccess());
    });

    it('should notify with an update failed message for update request failure', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const mepToastService = TestBed.inject(MepToastService);
      jest.spyOn(mepToastService, 'error');

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
      estimateLineItemSummaryService.getSummaryDataSource('1', signal([]));

      const beforeSendOptions = { headers: <any>{} };
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);
      createStoreSpy.mock.calls[0][0].errorHandler({ message: 'error' } as Error);

      expect(mepToastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    });

    it('should be configured to load the v1 summary view for the specified estimate', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemSummaryService.getSummaryDataSource('estimate-id', signal([]));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      expect(createStoreSpy.mock.calls[0][0].loadUrl).toEqual(`${estimateLineItemURI}/v1/estimate-id/view/summary`);
    });

    it('should NOT append rollUpKeys to the load URL when groupKeys is empty', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemSummaryService.getSummaryDataSource('estimate-id', signal([]));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const beforeSendOptions = { headers: <any>{}, url: `${estimateLineItemURI}/v1/estimate-id/view/summary` };
      createStoreSpy.mock.calls[0][0].onBeforeSend('load', beforeSendOptions);

      expect(beforeSendOptions.url).toEqual(`${estimateLineItemURI}/v1/estimate-id/view/summary`);
    });

    it('should append groupKeys as repeated rollUpKeys query parameters to the load URL when groupKeys has values', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemSummaryService.getSummaryDataSource('estimate-id', signal(['drawingId', 'itemType']));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const beforeSendOptions = { headers: <any>{}, url: `${estimateLineItemURI}/v1/estimate-id/view/summary` };
      createStoreSpy.mock.calls[0][0].onBeforeSend('load', beforeSendOptions);

      expect(beforeSendOptions.url).toEqual(
        `${estimateLineItemURI}/v1/estimate-id/view/summary?rollUpKeys=drawingId&rollUpKeys=itemType`
      );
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
      const expectedUrl = `${estimateLineItemURI}/v1/${estimateId}/view/missing-price-labor`;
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
    it('should get a list of summary line items ordered by designation first', () => {
      const estimateId = 'estimateId';
      const rollUpKeys = ['itemId', 'sizeString', 'replacedId'];

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      subject.getSummary(estimateId).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(
        `${estimateLineItemURI}/v1/${estimateId}/view/summary?sort=[{"selector":"isDesignation","desc":true}]`
      );
      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(
        `${estimateLineItemURI}/v1/${estimateId}/view/summary?sort=[{"selector":"isDesignation","desc":true}]`
      );
    });
  });

  describe('getOriginalItemDetails', () => {
    it('should retrieve original item details by replace id', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const replaceId = 'replace-id-1';
      const estimateId = 'estimateId';

      let data: ReplacedItemDetail;
      subject.getReplacedItemDetail(estimateId, replaceId).subscribe((details) => (data = details));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = `${estimateLineItemURI}/v1/${estimateId}/components/replacement/${replaceId}`;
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

  describe('Updates', () => {
    it('should add estimateId to request', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemSummaryService.getSummaryDataSource('test-estimate-id', signal(['testKey']));

      const sendData: any = { key: [], values: JSON.stringify({ prop: 'value' }) };
      const beforeSendOptions = { headers: {}, data: sendData };
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

      expect(sendData.estimateId).toEqual('test-estimate-id');
    });

    it('should add component identifiers when net price and discount multiplier are updated together', () => {
      // Arrange
      const options = { data: {} };
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
      const dataSource = estimateLineItemSummaryService.getSummaryDataSource('test-estimate-id', signal(['testKey']));

      jest.spyOn(dataSource, 'items').mockReturnValue([
        {
          id: [1, 2],
          itemId: 'item-id',
          sizeString: 'size',
          replacedId: 'replace-id',
          isDesignation: true,
        },
      ]);

      const beforeSendOptions: any = {
        headers: {},
        data: {
          key: JSON.stringify([1, 2]),
          values: JSON.stringify({ netPrice: 100, discountMultiplier: 2 }),
        },
      };

      // Act
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

      // Assert
      expect(beforeSendOptions.data.key).toEqual(JSON.stringify([]));
      expect(beforeSendOptions.data.itemId).toEqual('item-id');
      expect(beforeSendOptions.data.alternateReplacedId).toEqual('replace-id');
      expect(beforeSendOptions.data.isDesignation).toEqual(true);
    });

    const testCases = [
      { propertyName: 'netPrice' },
      { propertyName: 'labor' },
      { propertyName: 'discountMultiplier' },
      { propertyName: 'supplier' },
    ];
    testCases.forEach((testCase) => {
      describe(testCase.propertyName, () => {
        it('should add updated items itemId, sizeString, replacedId, isDesignation to request and set the key to empty array', () => {
          const options = { data: {} };
          const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
          const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

          var dataSource = estimateLineItemSummaryService.getSummaryDataSource('test-estimate-id', signal(['testKey']));

          const updateItem = {
            id: [1, 2],
            itemId: 'item-id',
            sizeString: 'size',
            replacedId: 'replace-id',
            isDesignation: true,
          };
          const otherItem = { id: [3, 4], itemId: 'x', sizeString: 'y', replaceId: 'z', isDesignation: true };
          jest.spyOn(dataSource, 'items').mockReturnValue([updateItem, otherItem]);

          const beforeSendOptions: any = {
            headers: {},
            data: {
              key: JSON.stringify([1, 2]),
              values: JSON.stringify({ [testCase.propertyName]: 1 }),
            },
          };
          createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

          expect(beforeSendOptions.data.key).toEqual(JSON.stringify([]));
          expect(beforeSendOptions.data.itemId).toEqual('item-id');
          expect(beforeSendOptions.data.alternateReplacedId).toEqual('replace-id');
          expect(beforeSendOptions.data.isDesignation).toEqual(true);
        });
      });
    });

    testCases.forEach((testCase) => {
      describe(testCase.propertyName, () => {
        it('should add grouped updated items itemId, sizeString, replacedId, isDesignation to request and set the key to empty array', () => {
          const options = { data: {} };
          const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
          const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

          var dataSource = estimateLineItemSummaryService.getSummaryDataSource(
            'test-estimate-id',
            signal(['testKey'])
          );

          const updateItem = {
            id: [1, 2],
            itemId: 'item-id',
            sizeString: 'size',
            replacedId: 'replace-id',
            isDesignation: true,
          };
          const otherItem = { id: [3, 4], itemId: 'x', sizeString: 'y', replaceId: 'z', isDesignation: true };
          const groupedItem: GroupItem = {
            key: 'group-key',
            items: [updateItem, otherItem],
          };
          const emptyGroupedItem: GroupItem = {
            key: 'group-key-empty',
            items: null,
          };
          jest.spyOn(dataSource, 'items').mockReturnValue([groupedItem, emptyGroupedItem]);

          const beforeSendOptions: any = {
            headers: {},
            data: {
              key: JSON.stringify([1, 2]),
              values: JSON.stringify({ [testCase.propertyName]: 1 }),
            },
          };
          createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

          expect(beforeSendOptions.data.key).toEqual(JSON.stringify([]));
          expect(beforeSendOptions.data.itemId).toEqual('item-id');
          expect(beforeSendOptions.data.alternateReplacedId).toEqual('replace-id');
          expect(beforeSendOptions.data.isDesignation).toEqual(true);
        });
      });
    });

    it('should not modify request payload for other requests', () => {
      const options = { data: {} };
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      var dataSource = estimateLineItemSummaryService.getSummaryDataSource(
        'test-estimate-id',
        signal(['testKey']),
      );

      const updateItem = {
        id: [1, 2],
        itemId: 'item-id',
        sizeString: 'size',
        replacedId: 'replace-id',
        isDesignation: true,
      };
      const otherItem = { id: [3, 4], itemId: 'x', sizeString: 'y', replaceId: 'z', isDesignation: true };
      jest.spyOn(dataSource, 'items').mockReturnValue([updateItem, otherItem]);

      const beforeSendOptions: any = {
        headers: {},
        data: {
          key: JSON.stringify([1, 2]),
          values: JSON.stringify({ catalogNumber: 'catalog number' }),
        },
      };
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

      expect(beforeSendOptions.data.key).toEqual(JSON.stringify([1, 2]));
      expect(beforeSendOptions.data.itemId).toBeUndefined();
      expect(beforeSendOptions.data.alternateReplacedId).toBeUndefined();
      expect(beforeSendOptions.data.isDesignation).toBeUndefined();
    });
  });
});
