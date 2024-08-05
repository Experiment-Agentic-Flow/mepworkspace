import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderTrimbleLibraryFeatureModule } from './shared-estimating-content-provider-trimble-library-feature.module';

describe('SharedEstimatingContentProviderTrimbleLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderTrimbleLibraryFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderTrimbleLibraryFeatureModule).toBeDefined();
  });
});
