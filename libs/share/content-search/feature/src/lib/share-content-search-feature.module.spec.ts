import { async, TestBed } from '@angular/core/testing';
import { ShareContentSearchFeatureModule } from './share-content-search-feature.module';

describe('ShareContentSearchFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ShareContentSearchFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ShareContentSearchFeatureModule).toBeDefined();
  });
});
