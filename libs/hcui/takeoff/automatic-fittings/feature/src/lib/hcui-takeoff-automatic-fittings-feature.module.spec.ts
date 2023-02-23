import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffAutomaticFittingsFeatureModule } from './hcui-takeoff-automatic-fittings-feature.module';

describe('HcuiTakeoffAutomaticFittingsFeatureModule', async () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffAutomaticFittingsFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiTakeoffAutomaticFittingsFeatureModule).toBeDefined();
  });
});
