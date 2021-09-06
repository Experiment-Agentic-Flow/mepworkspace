import { async, TestBed } from '@angular/core/testing';
import { SharedDistributorManagementFeatureModule } from './shared-distributor-management-feature.module';

describe('SharedContactsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedDistributorManagementFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedDistributorManagementFeatureModule).toBeDefined();
  });
});
