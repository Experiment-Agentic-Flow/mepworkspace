import { async, TestBed } from '@angular/core/testing';
import { SharedCostLibraryFeatureModule } from './shared-cost-library-feature.module';

describe('SharedCostLibraryFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedCostLibraryFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedCostLibraryFeatureModule).toBeDefined();
  });
});
