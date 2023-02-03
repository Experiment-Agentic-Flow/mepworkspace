import { async, TestBed } from '@angular/core/testing';
import { ConstructionContentPortalJobManagementDataAccessModule } from './construction-content-portal-job-management-data-access.module';

describe('ConstructionContentPortalJobManagementDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ConstructionContentPortalJobManagementDataAccessModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ConstructionContentPortalJobManagementDataAccessModule).toBeDefined();
  });
});
