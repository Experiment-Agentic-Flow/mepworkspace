import { TestBed } from '@angular/core/testing';
import { SharedEstimatingEstimatesFeatureModule } from './shared-estimating-estimates-feature.module';

describe('SharedEstimatingEstimatesFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatingEstimatesFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedEstimatingEstimatesFeatureModule).toBeDefined();
  });
});
