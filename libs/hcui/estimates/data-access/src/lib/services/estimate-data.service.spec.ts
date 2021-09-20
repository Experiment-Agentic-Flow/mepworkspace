import { Currency } from '@hcworkspace/utils-common';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { DuplicateEstimateViewModel } from './../models/estimate';
import { EstimateDataService } from './estimate-data.service';
import { EstimatesConfig } from '../config/estimatesConfig';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';
import { draft, Estimate } from '../models/estimate';

describe('EstimateDataService', () => {
  let httpTestingController: HttpTestingController;
  const config: EstimatesConfig = <any>{};

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EstimateDataService, { provide: EstimatesConfig, useFactory: () => config }],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([EstimateDataService], (service: EstimateDataService) => {
    expect(service).toBeTruthy();
  }));

  describe('getEstimates', () => {
    it('should return all estimates from the server', () => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.getEstimates().subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/estimate/list',
        method: 'GET',
      });

      req.flush([<any>{ id: 'id1' }]);

      expect(emissions[0]).toEqual([<any>{ id: 'id1' }]);
    });
  });

  describe('createEstimate', () => {
    it('should create estimate and make a httpClient POST request with correct URL', () => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.createEstimate(<Estimate>{ id: 'estimate-id' }).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/estimate',
        method: 'POST',
      });
      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
      expect(req.request.method).toEqual('POST');
      expect(req.request.url).toEqual(config.estimateDataURI, null);
    });

    it('should make a httpClient POST request with "No-Toast-On-Error" in headers', () => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      const subject = TestBed.inject(EstimateDataService);
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);

      const emissions = [];
      subject.createEstimate(<Estimate>{ id: 'estimate-id' }).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/estimate',
        method: 'POST',
      });

      httpTestController.verify();
      expect(req.request.method).toEqual('POST');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });
  });

  describe('duplicateEstimate()', () => {
    it('should call duplicateEstimate() and httpClient POST with correct URL', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const est = new DuplicateEstimateViewModel('id1', 'estimator1', 'en');

      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const result = service.duplicateEstimate(est);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateDataURI + '/duplicate', null);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.estimateDataURI + '/duplicate', null);
    });

    it('should return an observable that emits the result.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const duplicatedEstimate = new DuplicateEstimateViewModel('id1', 'estimator1', 'en');

      config.estimateDataURI = 'http://service/estimatedata/estimate';

      let estimate: Estimate;

      service.duplicateEstimate(duplicatedEstimate).subscribe((result) => (estimate = result));

      const testRequest = httpTestingController.expectOne(config.estimateDataURI + '/duplicate', null);

      const expected = <any>{ estimate: duplicatedEstimate };

      testRequest.flush(expected);
      expect(estimate).toEqual(expected);
    });
  });

  describe('deleteEstimate()', () => {
    it('should call deleteEstimate() and httpClient delete with correct URL.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';
      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const result = service.deleteEstimate(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateDataURI + '/' + estimateId, null);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(config.estimateDataURI + '/' + estimateId, null);
      expect(testRequest.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });

    it('should return an observable that emits the result.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      let deleteStatus: boolean;

      service.deleteEstimate(estimateId).subscribe((result) => (deleteStatus = result));

      const testRequest = httpTestingController.expectOne(config.estimateDataURI + '/' + estimateId, null);
      testRequest.flush(estimateId);

      expect(deleteStatus).toBeTruthy();
    });
  });

  describe('deleteAllEstimatesForProject()', () => {
    it('should call deleteAllEstimatesForProject() and httpClient delete with correct URL.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const projectId: string = 'proj_id';
      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const result = service.deleteAllEstimatesForProject(projectId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateDataURI + '/project/' + projectId, null);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(config.estimateDataURI + '/project/' + projectId, null);
      expect(testRequest.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });

    it('should return an observable that emits the result.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const projectId: string = 'proj_id';
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      let deleteStatus: boolean;

      service.deleteAllEstimatesForProject(projectId).subscribe((result) => (deleteStatus = result));

      const testRequest = httpTestingController.expectOne(config.estimateDataURI + '/project/' + projectId, null);
      testRequest.flush(projectId);

      expect(deleteStatus).toBeTruthy();
    });
  });

  describe('updateEstimates()', () => {
    it('should call updateEstimates() and httpClient put with correct URL and with "No-Toast-On-Error" in headers.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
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
        contentLanguage: 'en',
      };

      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const result = service.updateEstimate(estimate);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateDataURI, null);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(config.estimateDataURI, null);
      expect(testRequest.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });

    it('should return an observable that emits the result.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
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
        contentLanguage: 'en',
      };

      config.estimateDataURI = 'http://service/estimatedata/estimate';
      let resultingEstimate: Estimate;

      service.updateEstimate(estimate).subscribe((result) => (resultingEstimate = result));

      const testRequest = httpTestingController.expectOne(config.estimateDataURI, null);
      const expected = <any>{ payload: estimate };

      testRequest.flush(expected);
      expect(resultingEstimate).toEqual(expected);
    });
  });
});
