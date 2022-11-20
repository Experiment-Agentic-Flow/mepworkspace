import { TestBed } from '@angular/core/testing';
import { estimateTakeoffRoutes, HcuiEstimateTakeoffFeatureModule } from './hcui-estimate-takeoff-feature.module';

describe('HcuiEstimateTakeoffFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiEstimateTakeoffFeatureModule).toBeDefined();
  });

  it('each route from estimateTakeoffRoutes.children should have a breadcrumb label', () => {
    const activatedRouteSnapshot = {
      data: {
        breadcrumbData: 'breadcrumbData',
      },
    };
    const menuType = {
      estimates: 'Estimates',
    };
    const routes = estimateTakeoffRoutes(menuType)[0].children;
    routes.forEach((route) => {
      expect(route.data.breadcrumb.label({}, activatedRouteSnapshot)).toEqual(
        activatedRouteSnapshot.data.breadcrumbData
      );
    });
  });
});
