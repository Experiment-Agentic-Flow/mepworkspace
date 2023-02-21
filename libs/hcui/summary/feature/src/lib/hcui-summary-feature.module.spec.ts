import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiSummaryFeatureModule, summaryRoutes } from './hcui-summary-feature.module';

describe('HcuiSummaryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [],
      imports: [HcuiSummaryFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiSummaryFeatureModule).toBeDefined();
  });

  it(`pricing path should have a breadcrumb`, () => {
    const route = summaryRoutes.find((route) => route.path === 'pricing');
    const label = route.data.breadcrumb.label({}, {});
    expect(label).toEqual([
      {
        routeTranslationKey: 'pickSuppliers',
      },
    ]);
  });
});
