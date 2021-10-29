import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentDistributorPricingFeatureModule } from './shared-content-distributor-pricing-feature.module';

describe('Shared Content Distributor Pricing Feature Module', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentDistributorPricingFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContentDistributorPricingFeatureModule).toBeDefined();
  });
});
