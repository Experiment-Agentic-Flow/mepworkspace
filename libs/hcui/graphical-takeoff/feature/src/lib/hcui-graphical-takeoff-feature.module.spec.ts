import { async, TestBed } from '@angular/core/testing';
import { HcuiGraphicalTakeoffFeatureModule } from './hcui-graphical-takeoff-feature.module';

describe('HcuiGraphicalTakeoffFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiGraphicalTakeoffFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiGraphicalTakeoffFeatureModule).toBeDefined();
  });
});
