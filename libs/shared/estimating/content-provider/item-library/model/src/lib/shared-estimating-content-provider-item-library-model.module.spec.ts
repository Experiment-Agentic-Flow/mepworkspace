import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderItemLibraryModelModule } from './shared-estimating-content-provider-item-library-model.module';

describe('SharedEstimatingContentProviderItemLibraryModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderItemLibraryModelModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderItemLibraryModelModule).toBeDefined();
  });
});
