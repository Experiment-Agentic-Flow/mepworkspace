import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentDistributorPricingDataAccessModule } from './shared-content-distributor-pricing-data-access.module';

describe('SharedContentDistributorPricingDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentDistributorPricingDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentDistributorPricingDataAccessModule).toBeDefined();
  });
});
