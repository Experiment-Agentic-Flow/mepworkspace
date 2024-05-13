import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffEstimateFeatureModule } from './hcui-takeoff-estimate-feature.module';

describe('HcuiTakeoffEstimateFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffEstimateFeatureModule).toBeDefined();
  });
});
