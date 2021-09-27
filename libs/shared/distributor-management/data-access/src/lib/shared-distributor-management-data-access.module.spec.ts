import { async, TestBed } from '@angular/core/testing';
import { SharedDistributorManagementDataAccessModule } from './shared-distributor-management-data-access.module';

describe('SharedDistributorManagementDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedDistributorManagementDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedDistributorManagementDataAccessModule).toBeDefined();
  });
});
