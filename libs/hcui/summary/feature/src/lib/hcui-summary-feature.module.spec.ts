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

  it(`pricing path should contains breadcrumb information`, () => {
    const route = summaryRoutes.find((route) => route.path === 'pricing');
    const data = route.data;
    expect(data.breadcrumbInformation).toEqual(
      [{ key: 'summary', path: 'summary' }, { key: 'pickSuppliers', path: 'summary/pricing' }]
    );
  });
});
