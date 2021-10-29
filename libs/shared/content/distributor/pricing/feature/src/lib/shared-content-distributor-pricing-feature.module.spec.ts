import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentDistributorPricingFeatureModule } from './shared-content-distributor-pricing-feature.module'

describe('SharedContentDistributorPricingFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentDistributorPricingFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentDistributorPricingFeatureModule).toBeDefined();
  });
});
