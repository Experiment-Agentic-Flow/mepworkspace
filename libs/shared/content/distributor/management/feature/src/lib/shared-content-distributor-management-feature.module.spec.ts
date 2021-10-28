import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentDistributorManagementFeatureModule } from './shared-content-distributor-management-feature.module';

describe('SharedContentDistributorManagementFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentDistributorManagementFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContentDistributorManagementFeatureModule).toBeDefined();
  });
});
