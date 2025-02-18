import { TestBed } from '@angular/core/testing';
import {
  HcuiTakeoffAssembliesFeatureModule,
} from './hcui-takeoff-designations-feature.module';

describe('HcuiTakeoffAssembliesFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffAssembliesFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffAssembliesFeatureModule).toBeDefined();
  });
});
