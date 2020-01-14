import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { TestScheduler } from "rxjs/testing";
import { SummaryConfig } from "@hcworkspace/summary";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { LogsFacade } from "@hcworkspace/logger";

const scheduler = new TestScheduler((actual, expected) => {
  // asserting the two objects are equal
  // e.g. using chai.
  expect(actual).toEqual(expected);
});

let logsFacadeStub: LogsFacade = <any>{
  saveLog() {}
};

describe('Summary Services', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        SummaryService,
        { provide: SummaryConfig, useValue: {  } },
        { provide: LogsFacade, useFactory: () => logsFacadeStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(SummaryService);
    expect(subject).toBeTruthy();
  });

  describe('applyPricingUpdate', () => {
    it('should call the price update endpoint with the correct estimate id.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.pricingUpdateURI = 'http://priceupdate.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      subject.applyPricingUpdate("estimate-id").subscribe();

      httpTestingController.expectOne('http://priceupdate.service/PriceUpdate/estimate-id');
    });
  });

  describe('getSummary', () => {
    it('should call httpClient get with correct URL.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryURI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      subject.getSummary("estimate-id").subscribe();

      const req = httpTestingController.expectOne('http://summary.service/estimate-id');
      expect(req.request.method).toEqual('GET');
    });

    it('should return an observable that emits the result.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryURI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      let data: TakeoffSummary;
      const result = subject.getSummary("estimate-id").subscribe(summary => data = summary);

      const req = httpTestingController.expectOne('http://summary.service/estimate-id');
      req.flush({ id: 'summary-item-id' });

      expect(data).toEqual(<any>{ id: 'summary-item-id' });
    });
  });

  describe('putSummary', () => {
    it('should call httpClient get with correct URL.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryURI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      subject.putSummary(<any>{ id: 'estimate-id' }).subscribe();

      const req = httpTestingController.expectOne('http://summary.service/estimate-id');
      expect(req.request.body).toEqual({ id: 'estimate-id' });
      expect(req.request.method).toEqual('PUT');
    });

    it('should return an observable that emits.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryURI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      let hasEmitted = false;
      subject.putSummary(<any>{ id: 'estimate-id' }).subscribe(_ => hasEmitted = true);

      const req = httpTestingController.expectOne('http://summary.service/estimate-id');
      req.flush('');

      expect(hasEmitted).toBeTruthy();
    });
  });

  describe('applyPricingUpdatesForLuckinsItems()', () => {
    it('should call applyPricingUpdatesForLuckinsItems() and httpClient post with correct URL.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.pricingUpdateURI = 'http://priceupdate.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      const estimateId = 'esti1234';
      const priceItemsToUpdate = <any>{};

      subject.applyPricingUpdatesForLuckinsItems(estimateId, priceItemsToUpdate).subscribe();

      const testRequest = httpTestingController.expectOne(config.pricingUpdateURI + '/PriceUpdate/' + estimateId, priceItemsToUpdate);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.pricingUpdateURI + '/PriceUpdate/' + estimateId);
    });

    it('should catchError when the httpClient POST throws an error for applyPricingUpdatesForLuckinsItems', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.pricingUpdateURI = 'http://priceupdate.service';

      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      const estimateId = 'esti1234';
      const priceItemsToUpdate = <any>{};
      let errors = [];
      subject.applyPricingUpdatesForLuckinsItems(estimateId, priceItemsToUpdate).subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne('http://priceupdate.service/PriceUpdate/' + estimateId, priceItemsToUpdate);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.pricingUpdateURI + '/PriceUpdate/' + estimateId);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${config.pricingUpdateURI + '/PriceUpdate/' + estimateId}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`apply pricing updates for Luckins items failed: ${expectedError}`, 'error');
    });
  });
});
