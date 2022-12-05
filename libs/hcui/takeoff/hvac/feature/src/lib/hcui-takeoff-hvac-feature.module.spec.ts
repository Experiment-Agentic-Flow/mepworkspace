import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffHvacFeatureModule } from './hcui-takeoff-hvac-feature.module';

describe('HcuiTakeoffHvacFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiTakeoffHvacFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiTakeoffHvacFeatureModule).toBeDefined();
  });
});
