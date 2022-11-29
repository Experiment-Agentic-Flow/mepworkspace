import { TestBed } from '@angular/core/testing';
import { estimateTakeoffRoutes, HcuiTakeoffEstimateFeatureModule } from './hcui-takeoff-estimate-feature.module';

describe('HcuiTakeoffEstimateFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffEstimateFeatureModule).toBeDefined();
  });

  ['favorites', 'search', 'audit-trail', 'assemblies', 'custom-item'].forEach((path) => {
    it(`${path} path should have a breadcrumb`, () => {
      const activatedRouteSnapshot = {
        data: {
          breadcrumbData: 'breadcrumbData',
        },
      };
      const menuType = {
        estimates: 'Estimates',
      };
      const routes = estimateTakeoffRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === path);
      const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
      expect(label).toEqual(activatedRouteSnapshot.data.breadcrumbData);
    });
  });

  ['hvac'].forEach((path) => {
    it(`${path} should NOT have a breadcrumb`, () => {
      const menuType = {
        estimates: 'Estimates',
      };
      const routes = estimateTakeoffRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === path);
      expect(route.data.breadcrumb.skip).toEqual(true);
    });
  });
});
