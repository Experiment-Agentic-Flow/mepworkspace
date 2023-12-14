import { TestBed, waitForAsync } from '@angular/core/testing';
import {
  SharedContentDistributorManagementDataAccessModule
} from './shared-content-distributor-management-data-access.module';

describe('SharedContentDistributorManagementDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentDistributorManagementDataAccessModule.forRoot(<any>{}, <any>{}, <any>{}, <any>{}, <any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContentDistributorManagementDataAccessModule).toBeDefined();
  });
});
