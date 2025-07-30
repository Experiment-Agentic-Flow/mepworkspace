import { TestBed } from '@angular/core/testing';
import { TakeoffToolbarItemsService } from './takeoff-toolbar-items.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

class MockFeatureFlagsApi {
  getFlagStatus = jest.fn();
}
class MockEstimatesApi {
  selectedEstimate = jest.fn();
}

describe('TakeoffToolbarItemsService', () => {
  let service: TakeoffToolbarItemsService;
  let featureFlagsApi: MockFeatureFlagsApi;
  let estimatesApi: MockEstimatesApi;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffToolbarItemsService,
        { provide: FeatureFlagsApi, useClass: MockFeatureFlagsApi },
        { provide: EstimatesApi, useClass: MockEstimatesApi },
      ],
    });
    featureFlagsApi = TestBed.inject(FeatureFlagsApi) as unknown as MockFeatureFlagsApi;
    estimatesApi = TestBed.inject(EstimatesApi) as unknown as MockEstimatesApi;
    featureFlagsApi.getFlagStatus.mockReturnValue(() => true);
    service = TestBed.inject(TakeoffToolbarItemsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('showHvacTakeoff should be true when flag enabled and estimate is HVAC', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ industry: Industry.HVAC });
    expect(service.showHvacTakeoff()).toBe(true);
  });

  it('showAssembliesTakeoff should be true when estimate is not HVAC', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ industry: Industry.Electrical });
    expect(service.showAssembliesTakeoff()).toBe(true);
  });

  it('showEstimateAssembliesTakeoff should be false when estimate is HVAC', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ industry: Industry.HVAC });
    expect(service.showEstimateAssembliesTakeoff()).toBe(false);
  });

  it('showRecommendedTakeoff should be true when estimate is Electrical and flag enabled', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ industry: Industry.Electrical });
    expect(service.showRecommendedTakeoff()).toBe(true);
  });

  it('designationsEnabled should reflect the flag status', () => {
    expect(service.designationsEnabled()).toBe(true);
  });

  it('should return false when industry is null', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ industry: null });
    expect(service.showHvacTakeoff()).toBe(false);
    expect(service.showAssembliesTakeoff()).toBe(false);
    expect(service.showEstimateAssembliesTakeoff()).toBe(false);
    expect(service.showRecommendedTakeoff()).toBe(false);
  });

  it('should return false when industry is undefined', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ industry: undefined });
    expect(service.showHvacTakeoff()).toBe(false);
    expect(service.showAssembliesTakeoff()).toBe(false);
    expect(service.showEstimateAssembliesTakeoff()).toBe(false);
    expect(service.showRecommendedTakeoff()).toBe(false);
  });

});
