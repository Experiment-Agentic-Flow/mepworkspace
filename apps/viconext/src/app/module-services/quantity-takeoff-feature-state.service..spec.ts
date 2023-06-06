import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffFeatureStateService } from './quantity-takeoff-feature-state.service';

describe('QuantityTakeoffFeatureStateService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [QuantityTakeoffFeatureStateService],
    })
  );

  it('should return selectedEstimateId$ with mock value', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = '';
    service.selectedEstimateId$.subscribe((id) => (result = id));

    expect(result).toEqual(service.mockEstimateId);
  });
});
