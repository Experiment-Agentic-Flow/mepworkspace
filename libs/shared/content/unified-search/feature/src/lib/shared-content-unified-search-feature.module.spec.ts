import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentUnifiedSearchFeatureModule } from './shared-content-unified-search-feature.module';

describe('SharedContentUnifiedSearchFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    return TestBed.configureTestingModule({
      imports: [SharedContentUnifiedSearchFeatureModule],
      providers: [],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentUnifiedSearchFeatureModule).toBeDefined();
  });
});
