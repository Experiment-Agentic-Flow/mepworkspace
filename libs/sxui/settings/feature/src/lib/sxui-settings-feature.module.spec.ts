import { async, TestBed } from '@angular/core/testing';
import { SxuiSettingsFeatureModule } from './sxui-settings-feature.module';

describe('SxuiSettingsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SxuiSettingsFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SxuiSettingsFeatureModule).toBeDefined();
  });
});
