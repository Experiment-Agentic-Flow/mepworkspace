import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffDesignationsFeatureModule } from './hcui-takeoff-designations-feature.module';

describe('HcuiTakeoffDesignationsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffDesignationsFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffDesignationsFeatureModule).toBeDefined();
  });
});
