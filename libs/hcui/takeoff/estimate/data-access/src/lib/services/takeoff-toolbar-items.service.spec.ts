import { TestBed } from '@angular/core/testing';
import { TakeoffToolbarItemsService } from './takeoff-toolbar-items.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

class MockFeatureFlagsApi {
  getFlagStatus = jest.fn();
}
class MockEstimatesApi {
  selectedEstimate = jest.fn();
}
class MockDrawingsApi {
  selectedDrawing = jest.fn();
}
class MockCoreTakeoffFacade {
  activeTakeoff = jest.fn();
}

describe('TakeoffToolbarItemsService', () => {
  let service: TakeoffToolbarItemsService;
  let featureFlagsApi: MockFeatureFlagsApi;
  let estimatesApi: MockEstimatesApi;
  let drawingsApi: MockDrawingsApi;
  let coreTakeoffFacade: MockCoreTakeoffFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffToolbarItemsService,
        { provide: FeatureFlagsApi, useClass: MockFeatureFlagsApi },
        { provide: EstimatesApi, useClass: MockEstimatesApi },
        { provide: DrawingsApi, useClass: MockDrawingsApi },
        { provide: CoreTakeoffFacade, useClass: MockCoreTakeoffFacade },
      ],
    });
    featureFlagsApi = TestBed.inject(FeatureFlagsApi) as unknown as MockFeatureFlagsApi;
    estimatesApi = TestBed.inject(EstimatesApi) as unknown as MockEstimatesApi;
    drawingsApi = TestBed.inject(DrawingsApi) as unknown as MockDrawingsApi;
    coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade) as unknown as MockCoreTakeoffFacade;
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

  it('isAutoFittingsEnabled should be true when all conditions are met', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ id: '1' });
    drawingsApi.selectedDrawing.mockReturnValue({ id: '2' });
    coreTakeoffFacade.activeTakeoff.mockReturnValue({ measureType: ItemMeasureType.Length });
    expect(service.isAutoFittingsEnabled()).toBe(true);
  });
});
