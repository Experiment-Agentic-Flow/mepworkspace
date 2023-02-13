import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiContentProviderItemLibraryModelModule } from './hcui-content-provider-item-library-model.module.ts';

describe('HcuiContentProviderItemLibraryModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProviderItemLibraryModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiContentProviderItemLibraryModelModule).toBeDefined();
  });
});
