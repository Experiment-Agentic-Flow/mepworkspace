import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DuplicateOptions, EstimateToCreate, HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/models';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { HcuiEstimateDataService } from './estimate-data.service';

describe('HcuiEstimateDataService', () => {
  let service: HcuiEstimateDataService;
  let featureFlagsApi: FeatureFlagsApi;
  let mcaaApi: HcuiMcaaApi;
  let config: EstimatesConfig;
  const estimateDataUri = 'http://service/estimatedata';

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    mcaaApi = MockService(HcuiMcaaApi, {
      mcaaAuthDetails: signal({ mcaaTokenExpired: false } as McaaAuthDetails),
    });

    config = MockService(EstimatesConfig, {
      applicationId: 'testAppId',
      licenseFeatures: [],
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        HcuiEstimateDataService,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: HcuiMcaaApi, useValue: mcaaApi },
        { provide: EstimatesConfig, useValue: config },
        { provide: ESTIMATE_DATA_BASE_URI, useValue: estimateDataUri },
      ],
    });

    service = TestBed.inject(HcuiEstimateDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('isValidMcaaToken', () => {
    it('should return true if laborUnits is not MCAALabor', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.NECADifficult } as Estimate;

      expect(service.isValidMcaaToken(estimate)).toBe(true);
    });

    it('should return true if laborUnits is MCAALabor, TruEst_UKLicense flag is false, and mcaaTokenExpired is false', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_UKLicense') {
          return signal(false);
        }
      });

      mcaaApi.mcaaAuthDetails().mcaaTokenExpired = false;

      expect(service.isValidMcaaToken(estimate)).toBe(true);
    });

    it('should return false if laborUnits is MCAALabor and mcaaAuthDetails returns undefined', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_UKLicense') {
          return signal(false);
        }
      });

      mcaaApi.mcaaAuthDetails().mcaaTokenExpired = undefined;

      expect(service.isValidMcaaToken(estimate)).toBe(false);
    });

    it('should return false if laborUnits is MCAALabor and TruEst_UKLicense flag is true', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_UKLicense') {
          return signal(true);
        }
      });

      expect(service.isValidMcaaToken(estimate)).toBe(false);
    });

    it('should return false if laborUnits is MCAALabor, TruEst_UKLicense flag is false, and mcaaTokenExpired is true', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;

      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_UKLicense') {
          return signal(false);
        }
      });

      mcaaApi.mcaaAuthDetails().mcaaTokenExpired = true;
      expect(service.isValidMcaaToken(estimate)).toBe(false);
    });
  });

  describe('copyEstimate', () => {
    it('should make a httpClient POST request with correct URL to copy estimate endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const duplicateOptions = {
        copyCloseout: true,
        copyDrawings: true,
        copyEstimateLineItems: false,
        copyEstimateWbs: false,
      } as DuplicateOptions;
      const estimateToCreate = {
        transactionId: 'transactionId',
        generateNewProject: false,
        withTakeoff: true,
        estimateViewModel: {
          id: 'estimateId',
          name: 'copy estimate',
          industry: 'Electrical',
          region: 'US',
          workBreakdownTreeList: [{ id: '1', name: 'Phase' }],
          physicalDrawings: [{ id: 'drawing1', name: 'Drawing 1' }],
          estimatorName: 'estimatorName',
        } as HcuiEstimate,
        customerForest: 'customerForestId',
        duplicateOptions: duplicateOptions,
      } as EstimateToCreate;

      service.copyEstimateWithTakeoff(estimateToCreate).subscribe();

      const requestResult = httpTestingController.expectOne(estimateDataUri + '/estimateorchestrator/copy');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.templateEstimateId).toEqual('estimateId');
      expect(requestResult.request.body.customerForestId).toEqual('customerForestId');
      expect(requestResult.request.body.options.withTakeoffs).toEqual(true);
      expect(requestResult.request.body.transactionId).toBeDefined();
      expect(requestResult.request.body.isNewProject).toEqual(false);
      expect(requestResult.request.body.newEstimate).toEqual({
        name: 'copy estimate',
        industry: 'Electrical',
        region: 'US',
        estimatorName: 'estimatorName',
      });
      expect(requestResult.request.body.options.withTakeoffs).toEqual(true);
      expect(requestResult.request.body.workBreakdownTreeList).toEqual([{ id: '1', name: 'Phase' }]);
      expect(requestResult.request.body.physicalDrawings).toEqual([{ id: 'drawing1', name: 'Drawing 1' }]);
      expect(requestResult.request.body.options.duplicateOptions).toEqual(duplicateOptions);
      expect(requestResult.request.body.options.bidBreakdownsFeatureFlag).toEqual(false);
    });

    it('should include bidBreakdownsFeatureFlag as true when TruEst_BidBreakdown flag is enabled', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      (service.bidBreakdownEnabled as WritableSignal<boolean>).set(true);
      const duplicateOptions = {
        copyCloseout: true,
        copyDrawings: true,
        copyEstimateLineItems: false,
        copyEstimateWbs: false,
      } as DuplicateOptions;

      const estimateToCreate = {
        transactionId: 'transactionId',
        generateNewProject: false,
        withTakeoff: true,
        estimateViewModel: {
          id: 'estimateId',
          name: 'copy estimate',
          industry: 'Electrical',
          region: 'US',
          workBreakdownTreeList: [{ id: '1', name: 'Phase' }],
          physicalDrawings: [{ id: 'drawing1', name: 'Drawing 1' }],
          estimatorName: 'estimatorName',
        } as HcuiEstimate,
        customerForest: 'customerForestId',
        duplicateOptions: duplicateOptions,
      } as EstimateToCreate;

      service.copyEstimateWithTakeoff(estimateToCreate).subscribe();

      const requestResult = httpTestingController.expectOne(estimateDataUri + '/estimateorchestrator/copy');
      expect(requestResult.request.body.options.bidBreakdownsFeatureFlag).toEqual(true);
    });
  });
});
