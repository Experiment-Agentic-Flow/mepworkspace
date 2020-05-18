import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { TestScheduler } from "rxjs/testing";
import { SummaryConfig } from "@hcworkspace/summary";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { LogsFacade } from "@hcworkspace/logger";
import { TranslocoTestingModule, TranslocoService } from "@ngneat/transloco";

const scheduler = new TestScheduler((actual, expected) => {
  // asserting the two objects are equal
  // e.g. using chai.
  expect(actual).toEqual(expected);
});

let logsFacadeStub: LogsFacade = <any>{
  saveLog() {}
};

let translocoServiceStub: TranslocoService = <any>{
  getActiveLang() {}
}

describe('Summary Services', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule
      ],
      providers: [
        SummaryService,
        { provide: SummaryConfig, useValue: {  } },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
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
      config.summaryV2_URI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      subject.getSummary("estimate-id").subscribe();

      const req = httpTestingController.expectOne('http://summary.service/estimate-id');
      expect(req.request.method).toEqual('GET');
    });

    it('should return an observable that emits the result.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'http://summary.service';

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
      config.summaryV2_URI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      subject.putSummary(<any>{ id: 'estimate-id' }).subscribe();

      const req = httpTestingController.expectOne('http://summary.service/estimate-id');
      expect(req.request.body).toEqual({ id: 'estimate-id' });
      expect(req.request.method).toEqual('PUT');
    });

    it('should return an observable that emits.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      let hasEmitted = false;
      subject.putSummary(<any>{ id: 'estimate-id' }).subscribe(_ => hasEmitted = true);

      const req = httpTestingController.expectOne('http://summary.service/estimate-id');
      req.flush('');

      expect(hasEmitted).toBeTruthy();
    });
  });

  fdescribe('postVendorQuote()', () => {
    it('should call postVendorQuote() and httpClient post with correct URL.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'https://dev-services.summary';

      const activeCulture = 'fr';
      const translocoService: TranslocoService = TestBed.get(TranslocoService);
      spyOn(translocoService, 'getActiveLang').and.returnValue(activeCulture);

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const service: SummaryService = TestBed.get(SummaryService);
      const mantaEmailRequest = <any>{};
      service.postVendorQuote(mantaEmailRequest).subscribe();

      const testRequest = httpTestingController.expectOne(config.summaryV2_URI + `?culture=${activeCulture}`);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.summaryV2_URI);
      expect(testRequest.request.body).toEqual(mantaEmailRequest);
      expect(testRequest.request.params.toString()).toEqual(`culture=${activeCulture}`);
    });

    it('should return an observable that emits the result.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'https://dev-services.summary';

      const activeCulture = 'de';
      const translocoService: TranslocoService = TestBed.get(TranslocoService);
      spyOn(translocoService, 'getActiveLang').and.returnValue(activeCulture);

      const service: SummaryService = TestBed.get(SummaryService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      let result: TakeoffSummary;
      const mantaEmailRequest = <any>{};
      service.postVendorQuote(mantaEmailRequest).subscribe(summaryResult => (result = summaryResult));

      const testRequest = httpTestingController.expectOne(config.summaryV2_URI + `?culture=${activeCulture}`);
      const expectedSummaryResult = <any>{};
      testRequest.flush(expectedSummaryResult);

      expect(result).not.toBeNull();
      expect(result).toEqual(expectedSummaryResult);
    });
  });
});
