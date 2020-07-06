import { async, TestBed } from '@angular/core/testing';
import { HcuiEstimatesFeatureModule } from './hcui-estimates-feature.module';

describe('HcuiEstimatesFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimatesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimatesFeatureModule).toBeDefined();
  });
});
