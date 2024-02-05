import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { DRAFT, Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { EstimatesConfig } from '../config/estimates.config';
import { EstimateDataService } from './estimate-data.service';
import { COPYJOB_ORCHESTRATOR_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';

describe('EstimateDataService', () => {
  let httpTestingController: HttpTestingController;
  let config: EstimatesConfig;

  beforeEach(() => {
    config = <any>{};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateDataService,
        { provide: EstimatesConfig, useFactory: () => config },
        { provide: COPYJOB_ORCHESTRATOR_URI_BASE, useFactory: () => 'http://service/copyjoborchestrator' },
      ],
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

    it('should make a httpClient GET request with "X-Application" in headers', () => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      config.applicationId = 'test-app-id';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.getEstimates().subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/estimate/list',
        method: 'GET',
      });

      expect(req.request.headers.get('X-Application')).toEqual(config.applicationId);
    });

    it('should make a httpClient GET request with default application id in headers', () => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      config.applicationId = null;

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.getEstimates().subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/estimate/list',
        method: 'GET',
      });

      expect(req.request.headers.get('X-Application')).toEqual(subject.defaultApplicationId);
    });
  });

  describe('getEstimatesByProjectId', () => {
    it('should return all estimates by project id from the server', () => {
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';
      const projectId = 'testId';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.getEstimatesByProjectId(projectId).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate/' + 'list/' + projectId,
        method: 'GET',
      });

      req.flush([<any>{ projectId: projectId }]);

      expect(emissions[0]).toEqual([<any>{ projectId: projectId }]);
    });

    it('should make a httpClient GET request with "X-Application" in headers', () => {
      const projectId = 'testId';
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';
      config.applicationId = 'test-app-id';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.getEstimatesByProjectId(projectId).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate/' + 'list/' + projectId,
        method: 'GET',
      });

      expect(req.request.headers.get('X-Application')).toEqual(config.applicationId);
    });

    it('should make a httpClient GET request with default application id in headers', () => {
      const projectId = 'testId';
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';
      config.applicationId = null;

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.getEstimatesByProjectId(projectId).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate/' + 'list/' + projectId,
        method: 'GET',
      });

      expect(req.request.headers.get('X-Application')).toEqual(subject.defaultApplicationId);
    });
  });

  describe('checkEstimatesWithoutAProject', () => {
    it('should return if there are estimates without project id from the server', () => {
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.checkEstimatesWithoutAProject().subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate/' + 'noProject',
        method: 'GET',
      });

      req.flush(true);

      expect(emissions[0]).toEqual(true);
    });

    it('should make a httpClient GET request with "X-Application" in headers', () => {
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';
      config.applicationId = 'test-app-id';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.checkEstimatesWithoutAProject().subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate/' + 'noProject',
        method: 'GET',
      });

      expect(req.request.headers.get('X-Application')).toEqual(config.applicationId);
    });

    it('should make a httpClient GET request with default application id in headers', () => {
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';
      config.applicationId = null;

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.checkEstimatesWithoutAProject().subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate/' + 'noProject',
        method: 'GET',
      });

      expect(req.request.headers.get('X-Application')).toEqual(subject.defaultApplicationId);
    });
  });

  describe('getEstimate', () => {
    it('should return the specified from the server', () => {
      const testId = 'testId';
      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.getEstimate(testId).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: `http://service/estimatedata/estimate/${testId}`,
        method: 'GET',
      });

      req.flush([<any>{ id: testId }]);

      expect(emissions[0]).toEqual([<any>{ id: testId }]);
    });
  });

  describe('getEstimateForUsersCustomers', () => {
    it('should still call getForUsersCustomers if no license features are specified', (done) => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      config.licenseFeatures = undefined;

      const httpTestController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateDataService);
      subject.getEstimateForUsersCustomers('test-estimate-id').subscribe((e) => {
        expect(e).toEqual({ id: 'test-estimate-id', customerId: 'test-customer-id' } as EstimateWithCustomerId);
        done();
      });

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/estimate/getForUsersCustomers/test-estimate-id',
        method: 'GET',
      });
      req.flush({ id: 'test-estimate-id', customerId: 'test-customer-id' } as EstimateWithCustomerId);
    });

    it('should call getForUsersCustomers endpoint with specified license features are specified', (done) => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      config.licenseFeatures = [
        { coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed },
        { coreFeature: 'FEA-LC-CORE-POOL', licenseType: LicenseType.EmsPooled },
      ];

      const httpTestController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(EstimateDataService);
      subject.getEstimateForUsersCustomers('test-estimate-id').subscribe((e) => {
        expect(e).toEqual({ id: 'test-estimate-id', customerId: 'test-customer-id' } as EstimateWithCustomerId);
        done();
      });

      const req = httpTestController.expectOne((r) => {
        return (
          r.method === 'GET' && r.url === 'http://service/estimatedata/estimate/getForUsersCustomers/test-estimate-id'
        );
      });
      expect(req.request.params.get('licenseTypeByCoreFeatures[FEA-MEP-CORE]')).toEqual('EmsNamed');
      expect(req.request.params.get('licenseTypeByCoreFeatures[FEA-LC-CORE-POOL]')).toEqual('EmsPooled');
      req.flush({ id: 'test-estimate-id', customerId: 'test-customer-id' } as EstimateWithCustomerId);
    });
  });

  describe('createEstimate', () => {
    it('should create estimate and make a httpClient POST request with correct URL', () => {
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);

      const emissions = [];
      subject.createEstimate(<Estimate>{ id: 'estimate-id' }).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate',
        method: 'POST',
      });
      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
      expect(req.request.method).toEqual('POST');
      expect(req.request.url).toEqual(config.estimateDataURIV2, null);
    });

    it('should make a httpClient POST request with "X-Application" in headers', () => {
      config.estimateDataURIV2 = 'http://service/estimatedata/v2/estimate';
      config.applicationId = 'test-app-id';
      const subject = TestBed.inject(EstimateDataService);
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);

      const emissions = [];
      subject.createEstimate(<Estimate>{ id: 'estimate-id' }).subscribe((e) => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimatedata/v2/estimate',
        method: 'POST',
      });

      httpTestController.verify();
      expect(req.request.method).toEqual('POST');
      expect(req.request.headers.get('X-Application')).toEqual(config.applicationId);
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

    it('should call deleteEstimate() and httpClient delete with "X-Application" header', () => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      config.applicationId = 'test-app-id';

      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const estimateId: string = 'estimateId';

      const result = service.deleteEstimate(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateDataURI + '/' + estimateId, null);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(config.estimateDataURI + '/' + estimateId, null);
      expect(testRequest.request.headers.get('X-Application')).toEqual(config.applicationId);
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
    it('should call updateEstimates() and httpClient put with correct URL', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const estimate: Estimate = {
        id: 'abc',
        name: 'ekp',
        isDeleted: false,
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
        projectId: '',
      };

      config.estimateDataURI = 'http://service/estimatedata/estimate';

      const result = service.updateEstimate(estimate);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.estimateDataURI, null);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(config.estimateDataURI, null);
    });

    it('should return an observable that emits the result.', () => {
      const service: EstimateDataService = TestBed.inject(EstimateDataService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const estimate: Estimate = {
        id: 'abc',
        name: 'ekp',
        isDeleted: false,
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
        projectId: '',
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

  describe('duplicateEstimate', () => {
    it('should make a httpClient POST request with correct URL to duplicate estimate endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateDataService);
      const copyJobOrchestratorUri = TestBed.inject(COPYJOB_ORCHESTRATOR_URI_BASE);

      const estimateIdToCopyFrom = '112';
      const estimate: Estimate = <any>{
        id: 'estimateId',
        name: 'estimateName',
      };
      const isNewEstimate = true;
      const projectInfo = {
        projectId: '112',
        projectName: 'proj1',
        trimbleConnectLicenseId: 'id1',
      };

      subject.duplicateEstimate(estimateIdToCopyFrom, estimate, isNewEstimate, projectInfo).subscribe();

      const requestResult = httpTestingController.expectOne(copyJobOrchestratorUri + '/copyjob/duplicate');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(estimateIdToCopyFrom);
      expect(requestResult.request.body.newEstimate).toEqual(estimate);
      expect(requestResult.request.body.createNewProject).toEqual(isNewEstimate);
      expect(requestResult.request.body.projectId).toEqual(projectInfo.projectId);
      expect(requestResult.request.body.projectName).toEqual(projectInfo.projectName);
      expect(requestResult.request.body.trimbleConnectLicenseId).toEqual(projectInfo.trimbleConnectLicenseId);
    });
  });

  describe('loadCustomerEstimates', () => {
    it('should return the estimates for customer from the server', () => {
      config.estimateDataURI = 'http://service/estimatedata/estimate';
      const subject = TestBed.inject(EstimateDataService);
      const expectedEstimates = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: 'project 1',
          projectId: '231231',
          estimatorName: 'test 1',
          dueDate: '01/03/2021',
          createdDate: '02/03/2021',
          status: 'Draft',
        },
        {
          id: 'ab',
          name: 'estimate 2',
          projectName: 'project 2',
          projectId: '231231',
          estimatorName: 'test 2',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
        {
          id: 'abc',
          name: 'estimate 3',
          projectName: 'project 3',
          projectId: '231231',
          estimatorName: 'test 3',
          dueDate: new Date(),
          createdDate: '01/03/2021',
          status: 'Draft',
        },
        {
          id: '1',
          name: 'estimate mock',
          projectName: 'project 3',
          projectId: '231231',
          estimatorName: 'test 3',
          dueDate: new Date(),
          createdDate: '01/03/2021',
          status: 'Draft',
        },
        {
          id: '2',
          name: 'new name',
          projectName: 'project 3',
          projectId: '231231',
          estimatorName: 'test 3',
          dueDate: '01/03/2026',
          createdDate: '03/03/2021',
          status: 'Draft',
        },
        {
          id: '3',
          name: 'something',
          projectName: 'project 3',
          projectId: '231231',
          estimatorName: 'test 3',
          dueDate: new Date(),
          createdDate: '04/03/2021',
          status: 'Draft',
        },
      ];

      const emissions = [];
      subject.loadCustomerEstimates(['123']).subscribe((e) => emissions.push(e));

      expect(emissions[0].length).toEqual(expectedEstimates.length);

       expect(emissions[0]).toEqual(expectedEstimates);
    });
  });
});
