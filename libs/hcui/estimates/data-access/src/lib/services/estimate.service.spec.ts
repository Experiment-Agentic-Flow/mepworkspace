import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EstimateService, UOMLookups } from './estimate.service';
import { cold } from 'jasmine-marbles';
import { httpStreamMocker } from './http-stream-mocker';
import { HcuiEstimatesConfig } from '../config/estimates.config';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { DiscriminatorIndustry, DrawingView } from '@hcworkspace/data-models/estimate-models';
import { DRAFT } from '@hcworkspace/shared/estimating/estimates/model';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';

describe('EstimateService', () => {
  let httpTestingController: HttpTestingController;
  const config: HcuiEstimatesConfig = <any>{};

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EstimateService, { provide: HcuiEstimatesConfig, useFactory: () => config }],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([EstimateService], (service: EstimateService) => {
    expect(service).toBeTruthy();
  }));

  describe('getEstimate', () => {
    it('should make return the specified estimate from the server', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateService);

      const emissions = [];
      subject.getEstimate('estimate-id').subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate/estimate-id',
        method: 'GET',
      });

      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
    });
  });

  describe('getEstimates', () => {
    it('should return all estimates from the server', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateService);

      const emissions = [];
      subject.getEstimates().subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate/list',
        method: 'GET',
      });

      req.flush([<any>{ id: 'id1' }]);

      expect(emissions[0]).toEqual([<any>{ id: 'id1' }]);
    });
  });

  describe('getUOMList', () => {
    it('should return UOM list', () => {
      const expectedList: UOMLookups[] = [
        {
          Name: 'US customary units (feet, inches)',
        },
        {
          Name: 'Metric (centimeters, meters)',
        },
      ];
      const subject = TestBed.inject(EstimateService);

      const result = subject.getUOMList();

      expect(result).toEqual(expectedList);
    });
  });

  describe('getFirstDrawingForEstimate', () => {
    it('should make get request to the correct endpoint', inject([EstimateService], (service: EstimateService) => {
      config.drawingsURI = 'http://www.drawings.com';
      const estimateId = 'estimate-id';
      service.getFirstDrawingForEstimate(estimateId).subscribe();

      const testRequest = httpTestingController.expectOne({
        url: config.drawingsURI + '/drawing/list/' + estimateId + '/1',
        method: 'GET',
      });

      expect(testRequest.request.url).toEqual(config.drawingsURI + '/drawing/list/' + estimateId + '/1');
    }));

    it('should return an observable that emits first element of array returned', inject(
      [EstimateService],
      (service: EstimateService) => {
        config.drawingsURI = 'http://www.drawings.com';

        const test$ = httpStreamMocker(
          httpTestingController,
          service.getFirstDrawingForEstimate('estimate-id'),
          '---a|',
          {
            a: {
              url: 'http://www.drawings.com/drawing/list/estimate-id/1',
              method: 'GET',
              value: [{ id: 'first-drawing-id' }],
            },
          }
        );

        expect(test$).toBeObservable(cold('---a|', { a: { id: 'first-drawing-id' } }));
      }
    ));

    it('should return an observable that emits object with estimateId and thumbnailPath == null if returned array is empty', inject(
      [EstimateService],
      (service: EstimateService) => {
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

  describe('getThumbNails()', () => {
    it('should call getThumbNails() and httpClient post with correct URL.', () => {
      const service: EstimateService = TestBed.inject(EstimateService);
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
      const service: EstimateService = TestBed.inject(EstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const payload: string[] = ['drawing1', 'drawing2'];

      config.drawingsURI = 'http://www.drawings.com';

      let drawingViews: DrawingView[];

      service.getThumbNails(payload).subscribe((result) => (drawingViews = result));

      const testRequest = httpTestingController.expectOne(config.drawingsURI + '/drawing/list', null);

      const expected = <any>{ payload: payload };

      testRequest.flush(expected);
      expect(drawingViews).toEqual(expected);
    });
  });

  describe('deleteEstimate()', () => {
    it('should call deleteEstimate() and httpClient delete with correct URL.', () => {
      const service: EstimateService = TestBed.inject(EstimateService);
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
      const service: EstimateService = TestBed.inject(EstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';
      config.estimateURI = 'http://service/estimates/estimate';
      let deleteStatus: boolean;

      service.deleteEstimate(estimateId).subscribe((result) => (deleteStatus = result));

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/' + estimateId, null);
      testRequest.flush(estimateId);

      expect(deleteStatus).toBeTruthy();
    });
  });

  describe('createEstimate()', () => {
    it('should call createEstimate() and httpClient post with correct URL.', () => {
      const service: EstimateService = TestBed.inject(EstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';
      config.estimateURI = 'http://service/estimates/estimate';

      const result = service.createEstimate(<any>{ id: estimateId });
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateURI, null);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.estimateURI, null);
    });

    it('should return an observable that emits the result.', () => {
      const service: EstimateService = TestBed.inject(EstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';
      config.estimateURI = 'http://service/estimates/estimate';
      let estimate: HcuiEstimate;

      service.createEstimate(<any>{ id: estimateId }).subscribe((result) => (estimate = result));

      const testRequest = httpTestingController.expectOne(config.estimateURI, null);
      testRequest.flush(estimateId);

      expect(estimate).toBeTruthy();
    });
  });

  describe('saveEstimates()', () => {
    it('should call saveEstimates() and httpClient put with correct URL.', () => {
      const service: EstimateService = TestBed.inject(EstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const estimate: HcuiEstimate = {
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
        status: DRAFT,
        contentLanguage: 'en',
        isModelBased: false,
      };

      const estimates = [estimate];

      config.estimateURI = 'http://service/estimates/estimate';

      const result = service.saveEstimates(estimates);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateURI, null);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(config.estimateURI, null);
    });

    it('should return an observable that emits the result.', () => {
      const service: EstimateService = TestBed.inject(EstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const estimate: HcuiEstimate = {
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
        status: DRAFT,
        contentLanguage: 'en',
        isModelBased: false,
      };

      const estimates = [estimate];
      config.estimateURI = 'http://service/estimates/estimate';
      let resultingEstimates: HcuiEstimate[];

      service.saveEstimates(estimates).subscribe((result) => (resultingEstimates = result));

      const testRequest = httpTestingController.expectOne(config.estimateURI, null);
      const expected = <any>{ payload: estimates };

      testRequest.flush(expected);
      expect(resultingEstimates).toEqual(expected);
    });
  });

  describe('saveConfigureMaterialsandItemsSeed()', () => {
    it('should call saveConfigureMaterialsandItemsSeed() and httpClient get with correct URL.', () => {
      const service: EstimateService = TestBed.inject(EstimateService);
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
      const service: EstimateService = TestBed.inject(EstimateService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.systemURI = 'http://service/system';

      let savingResult: any;

      service.saveConfigureMaterialsandItemsSeed().subscribe((result) => (savingResult = result));

      const testRequest = httpTestingController.expectOne(config.systemURI + '/setupTenantSystems', null);

      testRequest.flush({});

      expect(savingResult).toEqual({});
    });
  });
});
