import { async, TestBed } from '@angular/core/testing';
import { SharedMepGridFeatureModule } from './shared-mep-grid-feature.module';

describe('SharedMepGridFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedMepGridFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedMepGridFeatureModule).toBeDefined();
  });
});
