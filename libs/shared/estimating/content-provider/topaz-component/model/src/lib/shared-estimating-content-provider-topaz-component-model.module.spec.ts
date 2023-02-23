import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderTopazComponentModelModule } from './shared-estimating-content-provider-topaz-component-model.module';

describe('SharedEstimatingContentProviderTopazComponentModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderTopazComponentModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderTopazComponentModelModule).toBeDefined();
  });
});
