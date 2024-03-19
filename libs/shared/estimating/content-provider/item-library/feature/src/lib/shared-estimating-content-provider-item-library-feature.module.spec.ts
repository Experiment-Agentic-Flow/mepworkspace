import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderItemLibraryFeatureModule } from './shared-estimating-content-provider-item-library-feature.module';

describe('SharedEstimatingContentProviderItemLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderItemLibraryFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderItemLibraryFeatureModule).toBeDefined();
  });
});
