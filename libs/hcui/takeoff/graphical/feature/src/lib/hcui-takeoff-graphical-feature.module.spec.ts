import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffGraphicalFeatureModule } from './hcui-takeoff-graphical-feature.module';

describe('HcuiTakeoffGraphicalFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffGraphicalFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffGraphicalFeatureModule).toBeDefined();
  });
});
