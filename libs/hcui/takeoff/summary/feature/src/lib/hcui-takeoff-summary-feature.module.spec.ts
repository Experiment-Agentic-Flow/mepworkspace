import { TestBed } from '@angular/core/testing';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { HcuiTakeoffSummaryFeatureModule, summaryRoutes } from './hcui-takeoff-summary-feature.module';

describe('HcuiTakeoffSummaryFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [],
      imports: [HcuiTakeoffSummaryFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffSummaryFeatureModule).toBeDefined();
  });

  it(`pricing path should contains breadcrumb information`, () => {
    const route = summaryRoutes.find((route) => route.path === 'pricing');
    const data = route.data;
    expect(data.breadcrumbInformation).toEqual([
      { key: 'summary', path: 'summary' },
      { key: 'pickSuppliers', path: 'summary/pricing' },
    ]);
  });

  it(`pricing path should contains breadcrumbs`, () => {
    const route = summaryRoutes.find((route) => route.path === 'pricing');

    const summaryBreadCrumb: BreadcrumbData = {
      name: 'Summary',
      path: 'summary',
    };

    const pricingBreadCrumb: BreadcrumbData = {
      name: 'Pick Suppliers',
      path: 'summary/pricing',
    };

    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: [summaryBreadCrumb, pricingBreadCrumb],
        breadcrumbInformation: [
          { key: 'summary', path: 'summary' },
          { key: 'pickSuppliers', path: 'summary/pricing' },
        ],
      },
    };

    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual([summaryBreadCrumb, pricingBreadCrumb]);
  });

  it(`empty path on summary should contains breadcrumbs`, () => {
    const route = summaryRoutes.find((route) => route.path === '');

    const summaryBreadCrumb: BreadcrumbData = {
      name: 'Summary',
      path: 'summary',
    };

    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: [summaryBreadCrumb],
        breadcrumbInformation: [{ key: 'summary', path: 'summary' }],
      },
    };

    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual([summaryBreadCrumb]);
  });

  it(`routeInterceptor on pricing path should return null`, () => {
    const route = summaryRoutes.find((route) => route.path === 'pricing');
    const routeInterceptor = route.data.breadcrumb.routeInterceptor({}, {});
    expect(routeInterceptor).toEqual(null);
  });
});
