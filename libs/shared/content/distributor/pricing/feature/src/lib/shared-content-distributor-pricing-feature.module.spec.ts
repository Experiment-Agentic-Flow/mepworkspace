import { waitForAsync, TestBed } from '@angular/core/testing';
import {
  distributorsPricingFeatureRoutes,
  SharedContentDistributorPricingFeatureModule,
} from './shared-content-distributor-pricing-feature.module';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';

describe('Shared Content Distributor Pricing Feature Module', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentDistributorPricingFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentDistributorPricingFeatureModule).toBeDefined();
  });

  it(`pricing-results path should have routeTranslationKey`, () => {
    const route = distributorsPricingFeatureRoutes[0].children.find((route) => route.path === 'pricing-results');
    const data = route.data;
    expect(data.routeTranslationKey).toEqual('priceResults');
  });

  it(`pricing-results path should have a breadcrumb`, () => {
    const route = distributorsPricingFeatureRoutes[0].children.find((route) => route.path === 'pricing-results');

    const pricingBreadCrumb: BreadcrumbData = {
      name: 'Pricing Results',
      path: 'pricing-results',
    };

    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: [pricingBreadCrumb],
      },
    };

    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual([pricingBreadCrumb]);
  });
});
