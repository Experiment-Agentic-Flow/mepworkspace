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

  [
    {
      fragment: 'directLabor',
      expectedBreadcrumb: [
        {
          name: 'Labor',
          path: '/estimate-closeout/labor',
        },
        {
          name: 'Direct Labor',
        },
      ],
    },
    {
      fragment: 'indirectLabor',
      expectedBreadcrumb: [
        {
          name: 'Labor',
          path: '/estimate-closeout/labor',
        },
        {
          name: 'Indirect Labor',
        },
      ],
    },
    {
      fragment: 'breakdownFactoring',
      expectedBreadcrumb: [
        {
          name: 'Labor',
          path: '/estimate-closeout/labor',
        },
        {
          name: 'Breakdown Factoring',
        },
      ],
    },
    {
      fragment: null,
      expectedBreadcrumb: [
        {
          name: 'Labor',
          path: 'labor',
        },
      ],
    },
  ].forEach((testcase) => {
    it(`labor path should have a breadcrumb`, () => {
      const activatedRouteSnapshot = {
        data: {
          breadcrumbData: [testcase.expectedBreadcrumb],
        },
        fragment: testcase.fragment
      }
      const menuType = {
        estimates: 'Estimates',
      };
      const routes = estimateCloseoutRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === 'labor');
      const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
      expect(label).toEqual(
        [testcase.expectedBreadcrumb]
      );
    });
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
    const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
    expect(label).toEqual(
      [closeoutBreadCrumb]
    );
  });
});
