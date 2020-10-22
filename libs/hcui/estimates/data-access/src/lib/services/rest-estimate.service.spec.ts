import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RestEstimateService, UOMLookups } from './rest-estimate.service';
import { cold } from 'jasmine-marbles';
import { httpStreamMocker } from './http-stream-mocker';
import { of, EMPTY } from 'rxjs';
import { EstimatesConfig } from '../config/estimatesConfig';
import { Currency } from '@hcworkspace/utils-common';
import { draft, Estimate } from '../models/estimate';
import { DuplicateEstimateViewModel } from './../models/estimate';
import { DiscriminatorIndustry, DrawingView } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';

describe('RestEstimateService', () => {
  let httpTestingController: HttpTestingController;
  const config: EstimatesConfig = <any>{};

  beforeEach(() => {
    const stateServiceStub = <any>{
      featureScheduleItems$: EMPTY,
      isUkLicenseFlag$: of(),
      isEUContent$: of(),
      get featureFlagData$() {
        return EMPTY;
      },
      get region$() {
        return EMPTY;
      },
      get industry$() {
        return EMPTY;
      }
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RestEstimateService,
        { provide: EstimatesConfig, useFactory: () => config },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([RestEstimateService], (service: RestEstimateService) => {
    expect(service).toBeTruthy();
  }));

  describe('getEstimate', () => {
    it('should make return the specified estimate from the server', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(RestEstimateService);

      const emissions = [];
      subject.getEstimate('estimate-id').subscribe(e => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate/estimate-id',
        method: 'GET'
      });

      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
    });
  });

  describe('getEstimates', () => {
    it('should return all estimates from the server', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(RestEstimateService);

      const emissions = []
      subject.getEstimates().subscribe(e => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate/list',
        method: 'GET'
      });

      req.flush([<any>{id: 'id1'}]);

      expect(emissions[0]).toEqual([<any>{id: 'id1'}]);
    });
  });

  describe('getUOMList', () => {
    it('should return UOM list', () => {
      const expectedList: UOMLookups[] = [{
        'Name': 'US customary units (feet, inches)'
      }, {

        'Name': 'Metric (centimeters, meters)'
      }];
      const subject = TestBed.inject(RestEstimateService);

      const result = subject.getUOMList();

      expect(result).toEqual(expectedList);
    });
  });

  describe('createEstimate', () => {
    it('should pass "copyJobItems=false" in the URI when featureScheduleItems is enabled', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(RestEstimateService);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureScheduleItems$ = of(true);

      const emissions = [];
      subject.createEstimate(<Estimate>{ id: 'estimate-id' }).subscribe(e => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate?copyJobItems=false',
        method: 'POST'
      });
      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
    });

    it('should pass "copyJobItems=true" in the URI when featureScheduleItems is not enabled', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(RestEstimateService);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureScheduleItems$ = of(false);

      const emissions = [];
      subject.createEstimate(<Estimate>{ id: 'estimate-id' }).subscribe(e => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate?copyJobItems=true',
        method: 'POST'
      });
      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
    });
  });

  describe('getFirstDrawingForEstimate', () => {
    it('should make get request to the correct endpoint', inject(
      [RestEstimateService],
      (service: RestEstimateService) => {
        config.drawingsURI = 'http://www.drawings.com';

        service.getFirstDrawingForEstimate('estimate-id').subscribe();

        httpTestingController.expectOne({
          url: 'http://www.drawings.com/drawing/list/estimate-id/1',
          method: 'GET'
        });
      }
    ));

    it('should return an observable that emits first element of array returned', inject(
      [RestEstimateService],
      (service: RestEstimateService) => {
        config.drawingsURI = 'http://www.drawings.com';

        const test$ = httpStreamMocker(
          httpTestingController,
          service.getFirstDrawingForEstimate('estimate-id'),
          '---a|',
          {
            a: {
              url: 'http://www.drawings.com/drawing/list/estimate-id/1',
              method: 'GET',
              value: [{ id: 'first-drawing-id' }]
            }
          }
        );

        expect(test$).toBeObservable(cold('---a|', { a: { id: 'first-drawing-id' } }));
      }
    ));

    it('should return an observable that emits object with estimateId and thumbnailPath == null if returned array is empty', inject(
      [RestEstimateService],
      (service: RestEstimateService) => {
        config.drawingsURI = 'http://www.drawings.com';

        const test$ = httpStreamMocker(
          httpTestingController,
          service.getFirstDrawingForEstimate('estimate-id'),
          '---a|',
          { a: { url: 'http://www.drawings.com/drawing/list/estimate-id/1', method: 'GET', value: [] } }
        );

        expect(test$).toBeObservable(
          cold('---a|', { a: { estimateId: 'estimate-id', thumbnailPath: null, rotation: null } })
        );
      }
    ));
  });

  describe('transferEstimateToContractManagement()', () => {
    it('should call transferEstimateToContractManagement() and httpClient post with correct URL.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const estimateId: string = 'estimateId';

      config.contractManagementURI = 'https://contractManagement';

      const result = service.transferEstimateToContractManagement(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(
        config.contractManagementURI + '/honeycomb/estimates/' + estimateId,
        null
      );
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(
        config.contractManagementURI + '/honeycomb/estimates/' + estimateId,
        null
      );
    });

    it('should return an observable that emits the result.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const estimateId: string = 'estimateId';

      config.contractManagementURI = 'https://contractManagement';

      let transferStatus: boolean;

      service.transferEstimateToContractManagement(estimateId).subscribe(result => (transferStatus = result));

      const testRequest = httpTestingController.expectOne(
        config.contractManagementURI + '/honeycomb/estimates/' + estimateId,
        null
      );

      const expected = <any>{ status: true };

      testRequest.flush(expected);
      expect(transferStatus).toEqual(expected);
    });
  });

  describe('duplicateEstimate()', () => {
    it('should call duplicateEstimate() and httpClient post with correct URL.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const est = new DuplicateEstimateViewModel('id1','estimator1','en');

      config.estimateURI = 'http://service/estimates/estimate';

      const result = service.duplicateEstimate(est);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/duplicate', null);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/duplicate', null);
    });

    it('should return an observable that emits the result.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const duplicatedEstimate = new DuplicateEstimateViewModel('id1','estimator1','en');

      config.estimateURI = 'http://service/estimates/estimate';

      let estimate: Estimate;

      service.duplicateEstimate(duplicatedEstimate).subscribe(result => estimate = result);

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/duplicate', null);

      const expected = <any>{ estimate: duplicatedEstimate };

      testRequest.flush(expected);
      expect(estimate).toEqual(expected);
    });
  });

  describe('getThumbNails()', () => {
    it('should call getThumbNails() and httpClient post with correct URL.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const payload: string[] = ['drawing1', 'drawing2'];
      config.drawingsURI = 'http://www.drawings.com';

      const result = service.getThumbNails(payload);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.drawingsURI + '/drawing/list', null);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.drawingsURI + '/drawing/list', null);
    });

    it('should return an observable that emits the result.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const payload: string[] = ['drawing1', 'drawing2'];

      config.drawingsURI = 'http://www.drawings.com';

      let drawingViews: DrawingView[];

      service.getThumbNails(payload).subscribe(result => drawingViews = result);

      const testRequest = httpTestingController.expectOne(config.drawingsURI + '/drawing/list', null);

      const expected = <any>{ payload: payload };

      testRequest.flush(expected);
      expect(drawingViews).toEqual(expected);
    });
  });

  describe('deleteEstimate()', () => {
    it('should call deleteEstimate() and httpClient delete with correct URL.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';
      config.estimateURI = 'http://service/estimates/estimate';

      const result = service.deleteEstimate(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/' + estimateId, null);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/' + estimateId, null);
    });

    it('should return an observable that emits the result.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';
      config.estimateURI = 'http://service/estimates/estimate';
      let deleteStatus: boolean;

      service.deleteEstimate(estimateId).subscribe(result => deleteStatus = result);

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/' + estimateId, null);
      testRequest.flush(estimateId);

      expect(deleteStatus).toBeTruthy();
    });
  });

  describe('saveEstimates()', () => {
    it('should call saveEstimates() and httpClient put with correct URL.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const est: Estimate = {
        id: 'abc',
        name: 'ekp',
        isDeleted: false,
        projectId: '',
        estimateid: 'id1',
        estimatorName: 'string',
        dueDate: null,
        createdDate: null,
        firstDrawingThumbUri: 'string',
        measurementSystem: null,
        laborUnits: null,
        priceUpdateAvailable: false,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: Currency.USD,
        mcaaLaborChosen: true,
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        status: draft,
        isFinalPricingLoaded: false,
        contentLanguage: 'en'
      };

      const estimates = [est];

      config.estimateURI = 'http://service/estimates/estimate';

      const result = service.saveEstimates(estimates);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateURI, null);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(config.estimateURI, null);
    });

    it('should return an observable that emits the result.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const estimate: Estimate = {
        id: 'abc',
        name: 'ekp',
        isDeleted: false,
        projectId: '',
        estimateid: 'id1',
        estimatorName: 'string',
        dueDate: null,
        createdDate: null,
        firstDrawingThumbUri: 'string',
        measurementSystem: null,
        laborUnits: null,
        priceUpdateAvailable: false,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: Currency.USD,
        mcaaLaborChosen: true,
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        status: draft,
        isFinalPricingLoaded: false,
        contentLanguage: 'en'
      };

      const estimates = [estimate];
      config.estimateURI = 'http://service/estimates/estimate';
      let resultingEstimates: Estimate[];

      service.saveEstimates(estimates).subscribe(result => resultingEstimates = result);

      const testRequest = httpTestingController.expectOne(config.estimateURI, null);
      const expected = <any>{ payload: estimates };

      testRequest.flush(expected);
      expect(resultingEstimates).toEqual(expected);
    });
  });

  describe('saveConfigureMaterialsandItemsSeed()', () => {
    it('should call saveConfigureMaterialsandItemsSeed() and httpClient get with correct URL.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.systemURI = 'http://service/system';

      const result = service.saveConfigureMaterialsandItemsSeed();
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI + '/setupTenantSystems', null);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/setupTenantSystems', null);
    });

    it('should return an observable that emits the result.', () => {
      const service: RestEstimateService = TestBed.inject(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.systemURI = 'http://service/system';

      let savingResult: any;

      service.saveConfigureMaterialsandItemsSeed().subscribe(result => savingResult = result);

      const testRequest = httpTestingController.expectOne(config.systemURI + '/setupTenantSystems', null);

      testRequest.flush({});

      expect(savingResult).toEqual({});
    });
  });
});
