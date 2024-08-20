import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderTrimbleLibraryDataAccessModule } from './shared-estimating-content-provider-trimble-library-data-access.module';

describe('SharedEstimatingContentProviderTrimbleLibraryDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderTrimbleLibraryDataAccessModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderTrimbleLibraryDataAccessModule).toBeDefined();
  });
});
