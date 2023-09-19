import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentListManagementDataAccessModule } from './shared-content-list-management-data-access.module';

describe('SharedContentListManagementDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentListManagementDataAccessModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContentListManagementDataAccessModule).toBeDefined();
  });
});
