import { waitForAsync, TestBed } from '@angular/core/testing';
import { estimateCloseoutRoutes, HcuiCloseoutFeatureModule } from './hcui-closeout-feature.module';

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
      expectedLabel: [
        {
          routeTranslationKey: 'labor',
          path: '/estimate-closeout/labor',
          parentUrl: '/estimate-closeout',
        },
        {
          routeTranslationKey: 'directLabor',
        },
      ],
    },
    {
      fragment: 'indirectLabor',
      expectedLabel: [
        {
          routeTranslationKey: 'labor',
          path: '/estimate-closeout/labor',
          parentUrl: '/estimate-closeout',
        },
        {
          routeTranslationKey: 'indirectLabor',
        },
      ],
    },
    {
      fragment: 'breakdownFactoring',
      expectedLabel: [
        {
          routeTranslationKey: 'labor',
          path: '/estimate-closeout/labor',
          parentUrl: '/estimate-closeout',
        },
        {
          routeTranslationKey: 'breakdownFactoring',
        },
      ],
    },
    {
      fragment: null,
      expectedLabel: [
        {
          routeTranslationKey: 'labor',
        },
      ],
    },
  ].forEach((testcase) => {
    it(`labor path should have a breadcrumb`, () => {
      const activatedRouteSnapshot = {
        fragment: testcase.fragment,
      };
      const menuType = {
        estimates: 'Estimates',
      };
      const path = 'labor';
      const routes = estimateCloseoutRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === path);
      const label = route.data.breadcrumb.label({}, activatedRouteSnapshot);
      expect(label).toEqual(testcase.expectedLabel);
    });
  });

  [
    { path: 'rental-equipment', routeTranslationKey: 'rentalEquipment' },
    { path: 'general-expenses', routeTranslationKey: 'generalExpenses' },
    { path: 'sub-contractors', routeTranslationKey: 'subContractors' },
    { path: 'final-pricing', routeTranslationKey: 'finalPricing' },
  ].forEach((testcase) => {
    it(`${testcase.path} path should have a breadcrumb`, () => {
      const menuType = {
        estimates: 'Estimates',
      };
      const routes = estimateCloseoutRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === testcase.path);
      const label = route.data.breadcrumb.label({}, {});
      expect(label).toEqual([
        {
          routeTranslationKey: testcase.routeTranslationKey,
        },
      ]);
    });
  });
});
