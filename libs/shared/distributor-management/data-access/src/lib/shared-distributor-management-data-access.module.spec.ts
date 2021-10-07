import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedDistributorManagementDataAccessModule } from './shared-distributor-management-data-access.module';

describe('SharedDistributorManagementDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedDistributorManagementDataAccessModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedDistributorManagementDataAccessModule).toBeDefined();
  });
});
