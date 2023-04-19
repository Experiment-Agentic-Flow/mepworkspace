import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalSchemaManagementFeatureModule } from './construction-content-portal-schema-management-feature.module';

describe('ConstructionContentPortalSchemaManagementFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [ConstructionContentPortalSchemaManagementFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(ConstructionContentPortalSchemaManagementFeatureModule).toBeDefined();
  });
});
