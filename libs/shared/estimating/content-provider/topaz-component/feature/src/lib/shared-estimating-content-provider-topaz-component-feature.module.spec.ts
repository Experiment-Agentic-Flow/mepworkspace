import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderTopazComponentFeatureModule } from './shared-estimating-content-provider-topaz-component-feature.module';

describe('SharedEstimatingContentProviderTopazComponentFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderTopazComponentFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderTopazComponentFeatureModule).toBeDefined();
  });
});
