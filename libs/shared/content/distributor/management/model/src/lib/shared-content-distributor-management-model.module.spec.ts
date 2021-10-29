import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentDistributorManagementModelModule } from './shared-content-distributor-management-model.module'

describe('SharedContenDistributorManagementModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentDistributorManagementModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentDistributorManagementModelModule).toBeDefined();
  });
});
