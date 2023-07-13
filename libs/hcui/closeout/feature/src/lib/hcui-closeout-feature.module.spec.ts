import { waitForAsync, TestBed } from '@angular/core/testing';
import { estimateCloseoutRoutes, HcuiCloseoutFeatureModule } from './hcui-closeout-feature.module';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';

describe('HcuiCloseoutFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiCloseoutFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiCloseoutFeatureModule).toBeDefined();
  });


    it(`labor path should have a breadcrumb`, () => {
      const path = 'labor';
      const closeoutBreadCrumb: BreadcrumbData = {
        name:'Labor',
        path:path
      };

      const activatedRouteSnapshot = {
        data: {
          breadcrumbData: [closeoutBreadCrumb],
        }
      }
      const menuType = {
        estimates: 'Estimates',
      };
      const routes = estimateCloseoutRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === path);
      const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
      expect(label).toEqual(
        [closeoutBreadCrumb]
      );
    });
  });


  [
    { path: 'rental-equipment', routeTranslationKey: 'rentalEquipment' },
    { path: 'general-expenses', routeTranslationKey: 'generalExpenses' },
    { path: 'sub-contractors', routeTranslationKey: 'subContractors' },
    { path: 'final-pricing', routeTranslationKey: 'finalPricing' },
  ].forEach((testcase) => {
    it(`${testcase.path} path should have a breadcrumb`, () => {
      const closeoutBreadCrumb: BreadcrumbData = {
        name: testcase.routeTranslationKey,
        path: testcase.path,
      };

      const activatedRouteSnapshot = {
        data: {
          breadcrumbData: [closeoutBreadCrumb],
        }
      }

      const menuType = {
        estimates: 'Estimates',
      };
      const routes = estimateCloseoutRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === testcase.path);
      const label = route.data.breadcrumb.label({},activatedRouteSnapshot);
      expect(label).toEqual(
        [closeoutBreadCrumb]
      );
    });
});
