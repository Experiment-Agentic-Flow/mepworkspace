import { TestBed } from '@angular/core/testing';
import { inject } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService, ProviderScope } from '@jsverse/transloco';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { HcuiWbsFeatureModule, companyWbsRoutes, estimateWbsRoutes } from './hcui-wbs-feature.module';

describe('HcuiWbsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiWbsFeatureModule],
    }).compileComponents();
  });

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

  it('should register both transloco scopes: hcuiWbsFeature and wbs', () => {
    const transloco = TestBed.inject(TranslocoService);
    // TRANSLOCO_SCOPE tokens might be multi provided; retrieve raw providers snapshot
    const scopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    const scopeNames = scopes.map((s) => s.scope);
    expect(scopeNames).toContain('hcuiWbsFeature');
    expect(scopeNames).toContain('wbs');

    // When asking for a key from shared scope ensure no throw (value may be key if test env has no loader, but call must succeed)
    expect(() => transloco.translate('wbs.companyCategoryBreadcrumb')).not.toThrow();
  });
});
