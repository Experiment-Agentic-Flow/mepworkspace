import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiWbsFeatureModule, companyWbsRoutes, estimateWbsRoutes } from './hcui-wbs-feature.module';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';

describe('HcuiWbsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiWbsFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(HcuiWbsFeatureModule).toBeDefined();
  });

  it('empty path for company wbs should contain breadcrumbs', () => {
    const route = companyWbsRoutes.find((route) => route.path === '');

    const wbsBreadcrumb: BreadcrumbData = {
      name: 'companywbs',
      path: '/mycontent/companywbs',
    };

    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: [wbsBreadcrumb],
        breadcrumbInformation: [{ key: 'Company Wbs', path: '/mycontent/companywbs' }],
      },
    };

    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual([wbsBreadcrumb]);
  });

  it(`':companyWbsCategory' path should contain breadcrumbs`, () => {
    const route = companyWbsRoutes.find((route) => route.path === ':companyWbsCategory');

    const wbsBreadcrumb: BreadcrumbData = {
      name: 'Area',
      path: '/area',
    };

    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: [wbsBreadcrumb],
        breadcrumbInformation: [{ key: 'Area', path: '/area' }],
      },
    };

    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual([wbsBreadcrumb]);
  });

  it('should have a module definition', () => {
    expect(HcuiWbsFeatureModule).toBeDefined();
  });

  it('empty path for estimate wbs should contain breadcrumbs', () => {
    const route = estimateWbsRoutes.find((route) => route.path === '');

    const wbsBreadcrumb: BreadcrumbData = {
      name: 'estimatewbs',
      path: '/estimatewbs/',
    };

    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: [wbsBreadcrumb],
        breadcrumbInformation: [{ key: 'Estimate Wbs', path: '/estimatewbs/' }],
      },
    };

    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual([wbsBreadcrumb]);
  });

  it(`':estimateWbsCategory' path should contain breadcrumbs`, () => {
    const route = estimateWbsRoutes.find((route) => route.path === ':estimateWbsCategory');

    const wbsBreadcrumb: BreadcrumbData = {
      name: 'Area',
      path: '/area',
    };

    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: [wbsBreadcrumb],
        breadcrumbInformation: [{ key: 'Area', path: '/area' }],
      },
    };

    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual([wbsBreadcrumb]);
  });
});
