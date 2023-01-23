import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalJobManagementModelModule } from './construction-content-portal-job-management-model.module';

describe('SxuiOrdersMConstructionContentPortalJobManagementModelModuledelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ConstructionContentPortalJobManagementModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ConstructionContentPortalJobManagementModelModule).toBeDefined();
  });
});
