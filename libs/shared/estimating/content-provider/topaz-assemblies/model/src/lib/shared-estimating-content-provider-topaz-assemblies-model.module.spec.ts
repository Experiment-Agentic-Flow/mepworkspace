import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatingContentProviderTopazAssembliesModelModule } from './shared-estimating-content-provider-topaz-assemblies-model.module.ts';

describe('SharedEstimatingContentProviderTopazAssembliesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderTopazAssembliesModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderTopazAssembliesModelModule).toBeDefined();
  });
});
