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

  it('each route from estimateTakeoffRoutes.children should have a breadcrumb label or skip set to true', () => {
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
      const shouldHideBreadcrumb = route.data.breadcrumb.skip;
      if (!shouldHideBreadcrumb) {
        const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
        expect(label).toEqual(activatedRouteSnapshot.data.breadcrumbData);
      }
      else {
        expect(shouldHideBreadcrumb).toEqual(true);
      }
    });
  });
});
