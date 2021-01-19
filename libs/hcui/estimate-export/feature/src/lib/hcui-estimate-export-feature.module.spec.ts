import { async, TestBed } from '@angular/core/testing';
import { HcuiEstimateExportFeatureModule } from './hcui-estimate-export-feature.module';

describe('HcuiEstimateExportFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateExportFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateExportFeatureModule).toBeDefined();
  });
});
