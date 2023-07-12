import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffFavoritesFeatureModule } from './hcui-takeoff-favorites-feature.module';

describe('HcuiTakeoffFavoritesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffFavoritesFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiTakeoffFavoritesFeatureModule).toBeDefined();
  });
});
