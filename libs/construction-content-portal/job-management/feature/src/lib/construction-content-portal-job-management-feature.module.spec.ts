import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalJobManagementFeatureModule } from './construction-content-portal-job-management-feature.module';

describe('ConstructionContentPortalJobManagementFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [ConstructionContentPortalJobManagementFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(ConstructionContentPortalJobManagementFeatureModule).toBeDefined();
  });
});
