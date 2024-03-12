import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiWbsFeatureModule, wbsFeatureRoutes } from './hcui-wbs-feature.module';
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

  it('empty path should not contain breadcrumbs', () => {
    const route = wbsFeatureRoutes.find((route) => route.path === '');
    expect(route.data.breadcrumb).toEqual({ skip: true });
  });

  it(`':wbsCategory' path should contain breadcrumbs`, () => {
    const route = wbsFeatureRoutes.find((route) => route.path === ':wbsCategory');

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
