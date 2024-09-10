import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffAutomaticFittingsFeatureModule } from './hcui-takeoff-automatic-fittings-feature.module';

describe('HcuiTakeoffAutomaticFittingsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffAutomaticFittingsFeatureModule],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(HcuiTakeoffAutomaticFittingsFeatureModule).toBeDefined();
  });
});
