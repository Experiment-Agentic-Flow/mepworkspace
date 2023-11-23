import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderFavoriteListsModelModule } from './shared-estimating-content-provider-favorite-lists-model.module';

describe('SharedEstimatingContentProviderFavoriteListsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderFavoriteListsModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderFavoriteListsModelModule).toBeDefined();
  });
});
