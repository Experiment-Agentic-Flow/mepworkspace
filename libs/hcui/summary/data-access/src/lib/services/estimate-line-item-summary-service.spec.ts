import { TestBed } from '@angular/core/testing';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemSummaryService } from './estimate-line-item-summary-service';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';

import * as $ from 'jquery';
import { LogsFacade } from '@hcworkspace/logger';
import CustomStore from 'devextreme/data/custom_store';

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

    const result = estimateLineItemSummaryService.getDataSource(null, 'test');

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
    result.load().done((result) => expect(result[0].id).toEqual(123));
  });

  it('should add estimate id filter in datasource for the estimate line item summary', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

    const result = estimateLineItemSummaryService.getDataSource('1', 'test');

    expect(result).toBeDefined();
    expect(result.filter()).toEqual([['estimateId', '=', '1']]);
  });
});
