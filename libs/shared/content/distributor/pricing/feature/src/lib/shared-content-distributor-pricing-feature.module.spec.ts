import { waitForAsync, TestBed } from '@angular/core/testing';
import {
  distributorsPricingFeatureRoutes,
  SharedContentDistributorPricingFeatureModule,
} from './shared-content-distributor-pricing-feature.module';

describe('Shared Content Distributor Pricing Feature Module', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentDistributorPricingFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentDistributorPricingFeatureModule).toBeDefined();
  });

  it(`pricing-results path should have a breadcrumb`, () => {
    const route = distributorsPricingFeatureRoutes[0].children.find((route) => route.path === 'pricing-results');
    const label = route.data.breadcrumb.label({}, {});
    expect(label).toEqual([{ routeTranslationKey: 'priceResults' }]);
  });
});
