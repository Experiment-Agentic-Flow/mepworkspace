import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalContentEnhancementRequestFeatureModule } from './construction-content-portal-content-enhancement-request-feature.module';

describe('ConstructionContentPortalContentEnhancementRequestFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [ConstructionContentPortalContentEnhancementRequestFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(ConstructionContentPortalContentEnhancementRequestFeatureModule).toBeDefined();
  });
});
