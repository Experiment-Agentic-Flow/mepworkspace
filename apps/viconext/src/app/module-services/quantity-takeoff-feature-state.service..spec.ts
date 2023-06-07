import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffFeatureStateService } from './quantity-takeoff-feature-state.service';

describe('QuantityTakeoffFeatureStateService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [QuantityTakeoffFeatureStateService],
    })
  );

  it('should be created', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });
});
