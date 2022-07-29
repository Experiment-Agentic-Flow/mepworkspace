import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedSitesFeatureModule } from './shared-sites-feature.module';

describe('SharedSitesFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedSitesFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedSitesFeatureModule).toBeDefined();
  });
});
