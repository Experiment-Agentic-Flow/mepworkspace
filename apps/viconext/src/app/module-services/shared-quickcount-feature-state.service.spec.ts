import { TestBed } from '@angular/core/testing';
import { SharedQuickcountFeatureStateService } from './shared-quickcount-feature-state.service';

describe('SharedQuickcountFeatureStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedQuickcountFeatureStateService],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedQuickcountFeatureStateService);
    expect(service).toBeTruthy();
  });
});
