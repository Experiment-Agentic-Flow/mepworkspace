import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemSummaryService } from './estimate-line-item-summary.service';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import * as $ from 'jquery';
import { LogsFacade } from '@hcworkspace/logger';
import CustomStore from 'devextreme/data/custom_store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SummaryNotification } from '../models/summary-notification-model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { SummaryFacade } from '../+state/summary.facade';

describe('Estimate Line Item Summary Service', () => {
  const getStore = (options: AspNetData.Options) => {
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
        { provide: SummaryDataAccessConfig, useValue: {} },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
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
        estimateLineItemSummaryService.getDataSourceConfiguration({
          estimateId: 'estimate-id',
          authorizationToken: '',
          rollUpKeys: ['itemId', 'sizeString'],
        })
      ).toThrow();
    });

    it('should validate that an estimate id has been specified', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() =>
        estimateLineItemSummaryService.getDataSourceConfiguration({
          estimateId: '',
          authorizationToken: 'token',
          rollUpKeys: ['itemId', 'sizeString'],
        })
      ).toThrow();
    });

    it('should validate that rollup keys has been specified', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() =>
        estimateLineItemSummaryService.getDataSourceConfiguration({
          estimateId: '',
          authorizationToken: 'token',
          rollUpKeys: undefined,
        })
      ).toThrow();
    });

    it('should setup datasource for the estimate line item summary', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const result = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });

      expect(result.dataSource.key()).toEqual('id');
      result.dataSource.load().done((result) => expect(result[0].id).toEqual(123));
    });

    it('should add estimate id filter in datasource for the estimate line item summary', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const result = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: '1',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });

      expect(result).toBeDefined();
      expect(result.dataSource.filter()).toEqual([['estimateId', '=', '1']]);
    });

    it('should be configured to load summary view of estimate line items for the specified estimate', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item';

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: '1',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });

      expect(createStoreSpy.calls.first().args[0].loadUrl).toEqual(
        'http://estimate-line-item/estimatelineitem/records/summary/1'
      );
    });

    it('should be configured to update the summary estimate line items', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item';

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: '1',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });

      expect(createStoreSpy.calls.first().args[0].updateUrl).toEqual(
        'http://estimate-line-item/estimatelineitem/records'
      );
    });
  });

  it('should setup datasource for the estimate line item summary', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

    const result = estimateLineItemSummaryService.getDataSourceConfiguration({
      estimateId: '1',
      authorizationToken: 'token',
      rollUpKeys: ['itemId', 'sizeString'],
    });

    expect(result.dataSource.key()).toEqual('id');
    result.dataSource.load().done((result) => expect(result[0].id).toEqual(123));
  });

  describe('applySummaryItemsFilter', () => {
    it('should configure the dataSource filter correctly when filtering Pricing Update items', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const summaryFacade = TestBed.inject(SummaryFacade);

      const gridDataSourceConfig = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });
      const filterSpy = spyOn(gridDataSourceConfig.dataSource, 'filter');
      const reloadGridDataSpy = spyOn(estimateLineItemSummaryService, 'reloadGridData');

      summaryFacade.arePricingUpdateItemsFiltered$ = of(true);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any[]>[{ itemId: 'item-1' }, { itemId: 'item-2' }]);
      estimateLineItemSummaryService.applySummaryItemsFilter();

      expect(filterSpy).toHaveBeenCalledWith([
        ['estimateId', '=', 'estimate-id'],
        'and',
        [['itemId', '=', 'item-1'], 'or', ['itemId', '=', 'item-2']],
      ]);
      expect(reloadGridDataSpy).toHaveBeenCalled();
    });

    it('should configure the dataSource filter correctly when filtering Missing Price items', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const summaryFacade = TestBed.inject(SummaryFacade);

      const gridDataSourceConfig = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });
      const filterSpy = spyOn(gridDataSourceConfig.dataSource, 'filter');
      const reloadGridDataSpy = spyOn(estimateLineItemSummaryService, 'reloadGridData');

      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);
      summaryFacade.areMissingPriceItemsFiltered$ = of(true);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      estimateLineItemSummaryService.applySummaryItemsFilter();

      expect(filterSpy).toHaveBeenCalledWith([['estimateId', '=', 'estimate-id'], 'and', ['netPrice', '=', 0]]);
      expect(reloadGridDataSpy).toHaveBeenCalled();
    });

    it('should configure the dataSource filter correctly when filtering Missing Labor items', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const summaryFacade = TestBed.inject(SummaryFacade);

      const gridDataSourceConfig = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });
      const filterSpy = spyOn(gridDataSourceConfig.dataSource, 'filter');
      const reloadGridDataSpy = spyOn(estimateLineItemSummaryService, 'reloadGridData');

      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.areMissingLaborItemsFiltered$ = of(true);
      estimateLineItemSummaryService.applySummaryItemsFilter();

      expect(filterSpy).toHaveBeenCalledWith([['estimateId', '=', 'estimate-id'], 'and', ['labor', '=', 0]]);
      expect(reloadGridDataSpy).toHaveBeenCalled();
    });
  });

  describe('getNotifications', () => {
    it('should succesfully retrieve notifications from the EstimateLineItem API', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item/summary.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';

      let data: SummaryNotification;
      subject.getNotifications(estimateId).subscribe((notifications) => (data = notifications));

      const expectedUrl =
        config.estimateLineItemURI + '/estimatelineitem/records/summary/notifications?estimateID=' + estimateId;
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

  describe('isQuoteNameUnique', () => {
    it('should succesfully retrieve "quote is unique" response from the EstimateLineItem API', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item/quote.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';
      const quoteName = 'Quote name';

      let data = null;
      subject.isQuoteNameUnique(estimateId, quoteName).subscribe((notification) => (data = notification));

      const expectedUrl =
        config.estimateLineItemURI + '/quote/records?estimateID=' + estimateId + '&quoteName=Quote%20name';
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      testRequest.flush('x');
      expect(data).toEqual(false);
    });

    it('should catch error response when "quote is unique" (i.e. does not already exist) from the EstimateLineItem API', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item/quote.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';
      const quoteName = 'Quote name';

      let data = null;
      subject.isQuoteNameUnique(estimateId, quoteName).subscribe((notification) => (data = notification));

      const expectedUrl =
        config.estimateLineItemURI + '/quote/records?estimateID=' + estimateId + '&quoteName=Quote%20name';
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      testRequest.flush('404 error', { status: 404, statusText: 'Not Found' });
      expect(data).toEqual(true);
    });
  });

  describe('createAndSendQuote', () => {
    it('should call httpClient get with correct URL', () => {
      const estimateLineItem: QuoteCreateRequestModel = <any>{};

      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item/quote.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      subject.createAndSendQuote(estimateLineItem).subscribe();

      const expectedUrl = config.estimateLineItemURI + '/quote/records';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('onBeforeSend', () => {
    it('should amend token on header before making request', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item';

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });
      const beforeSendOptions = { headers: <any>{} };
      createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

      expect(beforeSendOptions.headers.Authorization).toEqual('token');
    });

    it('should make the load request with rollup keys', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item';

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });
      const beforeSendOptions = { headers: <any>{}, url: config.estimateLineItemURI };
      createStoreSpy.calls.first().args[0].onBeforeSend('load', beforeSendOptions);

      expect(beforeSendOptions.url).toEqual(
        `${config.estimateLineItemURI}?rollUpKeys=${JSON.stringify(['itemId', 'sizeString'])}`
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
      rollUpKeys: ['itemId', 'sizeString'],
    });
    createStoreSpy.calls.first().args[0].errorHandler(<any>{ message: 'error' });

    expect(logsFacade.saveLog).toHaveBeenCalledWith('There was an issue with the request: error', 'error');
  });

  describe('getEstimateLineItemsForPriceUpdate', () => {
    it('should get the estimate line items for price update', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item/summary.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';
      const catalogs = ['luckins', 'luckinsIGH'];

      let data: EstimateLineItemPriceUpdate[];
      subject
        .getEstimateLineItemsForPriceUpdate(estimateId, catalogs)
        .subscribe((estimateLineItems) => (data = estimateLineItems));

      const expectedUrl = `${
        config.estimateLineItemURI
      }/estimatelineitem/records/priceupdate?estimateID=${estimateId}&catalogs=${JSON.stringify(catalogs)}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      const resultToReturn: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
        },
        {
          itemId: '2',
          catalog: 'luckinsIGH',
          labor: 20,
          unitPrice: 30,
          priceLaborUnit: 2,
          priceLaborUnitDisplayValue: '2',
        },
      ];

      testRequest.flush(resultToReturn);
      expect(data).toEqual(resultToReturn);
    });
  });

  describe('getSummary()', () => {
    it('should get a list of estimates line item grouped by itemId and sizeString', () => {
      const estimateId = 'estimateId';
      const rollUpKeys = ['itemId', 'sizeString'];

      const configStub: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      configStub.estimateLineItemURI = 'http://estimate-line-item';

      const subject = TestBed.inject(EstimateLineItemSummaryService);
      subject.getSummary(estimateId, ['itemId', 'sizeString']).subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(
        'http://estimate-line-item/estimatelineitem/records/summary/' +
          estimateId +
          `?rollUpKeys=${JSON.stringify(['itemId', 'sizeString'])}`
      );
      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(
        'http://estimate-line-item/estimatelineitem/records/summary/' +
          estimateId +
          `?rollUpKeys=${JSON.stringify([...rollUpKeys])}`
      );
    });
  });

  describe('applyEstimateLineItemsForPriceUpdate', () => {
    it('should call httpClient with correct URL', () => {
      const updates: EstimateLineItemPriceUpdate[] = <any>[{}];
      const estimateId = 'estimate-id';

      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      subject.applyEstimateLineItemsForPriceUpdate(estimateId, updates).subscribe();

      const expectedUrl = config.estimateLineItemURI + '/estimatelineitem/records/priceupdate/' + estimateId;
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('reloadGridData', () => {
    it('should reload the configured datasource', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item';

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const dataSourceConfig = estimateLineItemSummaryService.getDataSourceConfiguration({
        estimateId: 'estimate-id',
        authorizationToken: 'token',
        rollUpKeys: ['itemId', 'sizeString'],
      });
      dataSourceConfig.dataSource.reload = jasmine.createSpy('reload');

      estimateLineItemSummaryService.reloadGridData();

      expect(dataSourceConfig.dataSource.reload).toHaveBeenCalled();
    });

    it('should NOT attempt to reload any data when there is no configured datasource', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item';

      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() => estimateLineItemSummaryService.reloadGridData()).not.toThrow();
    });
  });
});
