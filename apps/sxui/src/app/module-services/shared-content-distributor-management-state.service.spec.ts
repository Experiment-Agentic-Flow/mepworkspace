import { TestBed } from '@angular/core/testing';
import { SharedContentDistributorManagementStateService } from './shared-content-distributor-management-state.service';

describe('SharedContentDistributorManagementStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedContentDistributorManagementStateService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContentDistributorManagementStateService);
    expect(subject).toBeTruthy();
  });

});
