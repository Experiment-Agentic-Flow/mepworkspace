import { async, TestBed } from '@angular/core/testing';
import { SharedContentSearchFeatureModule } from './shared-content-search-feature.module';

describe('ShareContentSearchFeatureModule', () => {
  beforeEach(async(() => {
    return TestBed.configureTestingModule({
      imports: [SharedContentSearchFeatureModule],
      providers: []
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentSearchFeatureModule).toBeDefined();
  });
});
