import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentDistributorPricingStatusModule } from './shared-content-distributor-pricing-status.module';
import { MockService } from 'ng-mocks';
import { PricingStatusService } from './services/pricing-status.service';

describe('Shared Content Distributor Pricing Status Module', () => {
  let pricingStatusServiceStub;
  let statusServiceFactoryStub;
  beforeEach(
    waitForAsync(() => {
      jest.clearAllMocks();
      pricingStatusServiceStub = MockService(PricingStatusService);
      statusServiceFactoryStub = jest.fn().mockName('useFactory').mockReturnValue(pricingStatusServiceStub);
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

  it('should create', () => {
    expect(SharedContentDistributorPricingStatusModule).toBeDefined();
  });
});
