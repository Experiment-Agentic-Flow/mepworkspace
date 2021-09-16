import { async, TestBed, waitForAsync } from '@angular/core/testing';
import { SharedDistributorManagementFeatureModule } from './shared-distributor-management-feature.module';

describe('SharedDistributorManagementFeatureModule', () => {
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
