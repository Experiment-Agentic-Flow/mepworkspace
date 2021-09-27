import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiSummaryFeatureModule } from './hcui-summary-feature.module';

describe('HcuiSummaryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [],
      imports: [HcuiSummaryFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiSummaryFeatureModule).toBeDefined();
  });
});
