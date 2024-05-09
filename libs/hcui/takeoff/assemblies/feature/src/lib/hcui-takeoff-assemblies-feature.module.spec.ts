import { TestBed } from '@angular/core/testing';
import {
  HcuiTakeoffAssembliesFeatureModule,
} from './hcui-takeoff-assemblies-feature.module';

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
