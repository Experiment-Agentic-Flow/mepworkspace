import { async, TestBed } from '@angular/core/testing';
import { LivecountModelsFeatureModule } from './livecount-models-feature.module';

describe('LivecountModelsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [LivecountModelsFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(LivecountModelsFeatureModule).toBeDefined();
  });
});
