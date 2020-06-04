import { async, TestBed } from '@angular/core/testing';
import { SharedContentSearchFeatureModule } from './shared-content-search-feature.module';

describe('ShareContentSearchFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentSearchFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentSearchFeatureModule).toBeDefined();
  });
});
