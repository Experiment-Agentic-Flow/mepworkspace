import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalContentToolsFeatureModule } from './construction-content-portal-content-tools-feature.module';

describe('ConstructionContentPortalContentToolsFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [ConstructionContentPortalContentToolsFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(ConstructionContentPortalContentToolsFeatureModule).toBeDefined();
  });
});
