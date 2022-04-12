import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentDistributorPricingStatusModule } from './shared-content-distributor-pricing-status.module';
import { MockService } from 'ng-mocks';
import { PricingStatusService } from './services/pricing-status.service';

describe('Shared Content Distributor Pricing Status Module', () => {
  let pricingStatusServiceStub;
  let statusServiceFactoryStub;
  beforeEach(
    waitForAsync(() => {
      pricingStatusServiceStub = MockService(PricingStatusService);
      statusServiceFactoryStub = jasmine.createSpy('useFactory').and.returnValue(pricingStatusServiceStub);
      TestBed.configureTestingModule({
        imports: [SharedContentDistributorPricingStatusModule],
        providers: [
          {
            provide: PricingStatusService,
            useFactory: statusServiceFactoryStub,
          },
        ],
      }).compileComponents();
    })
  );

  it('should eagerly instantiate the Pricing Status Service on module creation', () => {
    const statusModule = TestBed.inject(SharedContentDistributorPricingStatusModule);

    expect(statusModule).toBeDefined();
    expect(statusServiceFactoryStub).toHaveBeenCalled();
  });
});
