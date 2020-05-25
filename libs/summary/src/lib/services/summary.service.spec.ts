import { Estimate, EstimateViewModel } from '@hcworkspace/data-models/estimate-models';
import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { TestScheduler } from "rxjs/testing";
import { SummaryConfig } from "@hcworkspace/summary";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TakeoffSummary, TakeoffSummaryModel } from "../models/takeoff-summary.model";
import { LogsFacade } from "@hcworkspace/logger";
import { DrawingViewModel } from './../../../../drawings/src/lib/models/drawing-model';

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

      const estimateId = 'estimate-id';
      const expectedUrl = config.pricingUpdateURI + '/PriceUpdate/' + estimateId;
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedUrl);
    });
  });

  describe('getSummaryWithDrawings', () => {
    it('should call httpClient get with correct URL.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);
      const drawings: any = new Array<DrawingViewModel>(); 
      const singleDrawing: DrawingViewModel = new DrawingViewModel;
      singleDrawing.id = "123";
      singleDrawing.name = "smokeyDrawing";
      drawings[0] = singleDrawing;
      const estimate: Estimate = new EstimateViewModel("test");
      estimate.id = "456";
      estimate.name = "smokeyEstimate";

      subject.getSummaryWithDrawings(drawings, estimate).subscribe();

      const req = httpTestingController.expectOne(config.summaryV2_URI + '/getsummary');
      expect(req.request.method).toEqual('POST');
    });

    it('should return an observable that emits the result.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      let data: TakeoffSummary;

      const drawings: any = new Array<DrawingViewModel>(); 
      const singleDrawing: DrawingViewModel = new DrawingViewModel;
      singleDrawing.id = "123";
      singleDrawing.name = "smokeyDrawing";
      drawings[0] = singleDrawing;
      const estimate: Estimate = new EstimateViewModel("test");
      estimate.id = "summary-item-id";
      estimate.name = "smokeyEstimate";
      const result = subject.getSummaryWithDrawings(drawings, estimate).subscribe(summary => data = summary);

      const resultToReturn = <any>{ id: 'summary-item-id' };

      const testRequest = httpTestingController.expectOne(config.summaryV2_URI + '/getsummary');
      expect(testRequest.request.method).toEqual('POST');
      testRequest.flush(resultToReturn);
      expect(data).toEqual(resultToReturn);
    });
  });

  describe('putSummaryWithDrawings', () => {
    it('should call httpClient get with correct URL.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);
      //summary: TakeoffSummary, drawingList: Drawing[], estmate: Estimate 

      const drawings: any = new Array<DrawingViewModel>(); 
      const singleDrawing: DrawingViewModel = new DrawingViewModel;
      singleDrawing.id = "123";
      singleDrawing.name = "smokeyDrawing";
      drawings[0] = singleDrawing;
      const estimate: Estimate = new EstimateViewModel("test");
      estimate.id = "456";
      estimate.name = "smokeyEstimate";
      const summary: TakeoffSummary = new TakeoffSummaryModel();
      summary.id = "789";
      
      subject.putSummaryWithDrawings(summary, drawings, estimate).subscribe();

      const req = httpTestingController.expectOne(config.summaryV2_URI);
      //expect(req.request.body).toEqual({ id: 'estimate-id' });
      expect(req.request.method).toEqual('PUT');
    });

    it('should return an observable that emits.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'http://summary.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: SummaryService = TestBed.get(SummaryService);

      let hasEmitted = false;

      const drawings: any = new Array<DrawingViewModel>(); 
      const singleDrawing: DrawingViewModel = new DrawingViewModel;
      singleDrawing.id = "123";
      singleDrawing.name = "smokeyDrawing";
      drawings[0] = singleDrawing;
      const estimate: Estimate = new EstimateViewModel("test");
      estimate.id = "456";
      estimate.name = "smokeyEstimate";
      const summary: TakeoffSummary = new TakeoffSummaryModel();
      summary.id = "789";
      subject.putSummaryWithDrawings(summary, drawings, estimate).subscribe(_ => hasEmitted = true);

      const req = httpTestingController.expectOne(config.summaryV2_URI);
      req.flush('');

      expect(hasEmitted).toBeTruthy();
    });
  });

  describe('postVendorQuote()', () => {
    it('should call postVendorQuote() and httpClient post with correct URL and culture query strings for a non CH region.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'https://dev-services.summary';

      const activeCulture = 'en-GB';
      const translocoService: TranslocoService = TestBed.get(TranslocoService);
      spyOn(translocoService, 'getActiveLang').and.returnValue(activeCulture);

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const service: SummaryService = TestBed.get(SummaryService);
      const mantaEmailRequest = <any>{};
      service.postVendorQuote(mantaEmailRequest, 'UK').subscribe();

      const testRequest = httpTestingController.expectOne(config.summaryV2_URI + `?culture=${activeCulture}&ui-culture=${activeCulture}`);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.summaryV2_URI + `?culture=${activeCulture}&ui-culture=${activeCulture}`);
      expect(testRequest.request.body).toEqual(mantaEmailRequest);
    });

    it('should call postVendorQuote() and httpClient post with correct URL and culture query strings for a CH region and de culture.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'https://dev-services.summary';

      const activeCulture = 'de';
      const specificCulture = 'de-CH';
      const translocoService: TranslocoService = TestBed.get(TranslocoService);
      spyOn(translocoService, 'getActiveLang').and.returnValue(activeCulture);

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const service: SummaryService = TestBed.get(SummaryService);
      const mantaEmailRequest = <any>{};
      service.postVendorQuote(mantaEmailRequest, 'CH').subscribe();

      const cultureQueryString = `?culture=${specificCulture}&ui-culture=${activeCulture}`

      const testRequest = httpTestingController.expectOne(config.summaryV2_URI + cultureQueryString);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.summaryV2_URI + cultureQueryString);
      expect(testRequest.request.body).toEqual(mantaEmailRequest);
    });

    it('should call postVendorQuote() and httpClient post with correct URL and culture query strings for a CH region and fr culture.', () => {
      const config: SummaryConfig = TestBed.get(SummaryConfig);
      config.summaryV2_URI = 'https://dev-services.summary';

      const activeCulture = 'fr';
      const specificCulture = 'fr-CH';
      const translocoService: TranslocoService = TestBed.get(TranslocoService);
      spyOn(translocoService, 'getActiveLang').and.returnValue(activeCulture);

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const service: SummaryService = TestBed.get(SummaryService);
      const mantaEmailRequest = <any>{};
      service.postVendorQuote(mantaEmailRequest, 'CH').subscribe();

      const cultureQueryString = `?culture=${specificCulture}&ui-culture=${activeCulture}`

      const testRequest = httpTestingController.expectOne(config.summaryV2_URI + cultureQueryString);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.summaryV2_URI + cultureQueryString);
      expect(testRequest.request.body).toEqual(mantaEmailRequest);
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
      service.postVendorQuote(mantaEmailRequest, 'UK').subscribe(summaryResult => (result = summaryResult));

      const testRequest = httpTestingController.expectOne(config.summaryV2_URI + `?culture=${activeCulture}&ui-culture=${activeCulture}`);
      const expectedSummaryResult = <any>{};
      testRequest.flush(expectedSummaryResult);

      expect(result).not.toBeNull();
      expect(result).toEqual(expectedSummaryResult);
    });
  });
});
