import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatingEstimatesFeatureModule } from './shared-estimating-estimates-feature.module';

describe('SharedEstimatingEstimatesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingEstimatesFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedEstimatingEstimatesFeatureModule).toBeDefined();
  });
});
