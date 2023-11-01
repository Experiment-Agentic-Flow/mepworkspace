import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentListManagementFeatureModule } from './shared-content-list-management-feature.module';

describe('SharedContentListManagementFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentListManagementFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContentListManagementFeatureModule).toBeDefined();
  });
});
