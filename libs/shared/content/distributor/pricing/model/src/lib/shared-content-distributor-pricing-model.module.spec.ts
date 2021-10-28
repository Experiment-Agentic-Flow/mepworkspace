import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentDistributorPricingModelModule } from './shared-content-distributor-pricing-model.module'

describe('SharedContentDistributorPricingFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentDistributorPricingModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentDistributorPricingModelModule).toBeDefined();
  });
});
