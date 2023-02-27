import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffAssembliesFeatureModule } from './hcui-takeoff-assemblies-feature.module';

describe('HcuiTakeoffAssembliesFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiTakeoffAssembliesFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiTakeoffAssembliesFeatureModule).toBeDefined();
  });
});
