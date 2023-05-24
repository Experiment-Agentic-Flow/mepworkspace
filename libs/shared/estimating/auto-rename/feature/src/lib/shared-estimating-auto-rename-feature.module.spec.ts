import { async, TestBed } from '@angular/core/testing';
import { SharedEstimatingAutoRenameFeatureModule } from './shared-estimating-auto-rename-feature.module';

describe('SharedEstimatingAutoRenameFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingAutoRenameFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedEstimatingAutoRenameFeatureModule).toBeDefined();
  });
});
