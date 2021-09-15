import { waitForAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { SharedDistributorManagementFeatureModule } from './shared-distributor-management-feature.module';

describe('SharedContactsFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedDistributorManagementFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedDistributorManagementFeatureModule).toBeDefined();
  });
});
