import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatingItemLibraryFeatureModule } from './shared-estimating-item-library-feature.module';

describe('SharedEstimatingItemLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingItemLibraryFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedEstimatingItemLibraryFeatureModule).toBeDefined();
  });
});
