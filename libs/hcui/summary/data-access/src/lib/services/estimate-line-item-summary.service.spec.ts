import { TestBed } from '@angular/core/testing';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemSummaryService } from './estimate-line-item-summary.service';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';

import * as $ from 'jquery';
import { LogsFacade } from '@hcworkspace/logger';
import CustomStore from 'devextreme/data/custom_store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SummaryNotification } from '../models/summary-notification-model';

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
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateLineItemSummaryService);
    expect(subject).toBeTruthy();
  });

  it('should setup datasource for the estimate line item summary', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

    const result = estimateLineItemSummaryService.getDataSourceConfiguration(null, 'test');

    expect(result.dataSource).toBeDefined();
    expect(result.dataSource.key()).toEqual('id');
    result.dataSource.load().done((result) => expect(result[0].id).toEqual(123));
  });

  it('should add estimate id filter in datasource for the estimate line item summary', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

    const result = estimateLineItemSummaryService.getDataSourceConfiguration('1', 'test');

    expect(result).toBeDefined();
    expect(result.dataSource.filter()).toEqual([['estimateId', '=', '1']]);
  });

  describe('getMissingLaborAndNetPriceItemsCount', () => {
    it('should call httpClient get with correct URL.', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item/summary.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId: string = 'estimate-fakeid';

      subject.getMissingLaborAndNetPriceItemsCount(estimateId).subscribe();

      const expectedUrl = config.estimateLineItemURI + '/notifications?estimateID=' + estimateId;
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedUrl);
    });

    it('should return an observable that emits the result.', () => {
      const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
      config.estimateLineItemURI = 'http://estimate-line-item/summary.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const estimateId = 'estimate-fakeid';
      let data: SummaryNotification;

      subject.getMissingLaborAndNetPriceItemsCount(estimateId).subscribe((summary) => (data = summary));

      const expectedUrl = config.estimateLineItemURI + '/notifications?estimateID=' + estimateId;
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
});
