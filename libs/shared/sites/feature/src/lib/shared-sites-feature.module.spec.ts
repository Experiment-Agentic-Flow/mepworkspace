import { async, TestBed } from '@angular/core/testing';
import { SharedSitesFeatureModule } from './shared-sites-feature.module';

describe('SharedSitesFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedSitesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedSitesFeatureModule).toBeDefined();
  });
});
