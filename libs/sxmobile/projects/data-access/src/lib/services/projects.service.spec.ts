import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxmobileProjectsService } from './projects.service';
import { MockModule } from 'ng-mocks';
import { SxmobileProjectsDataAccessModule } from "@hcworkspace/sxmobile/projects/data-access";
import { MOBILE_PROCUREMENT_BASE_URI } from "@hcworkspace/sxmobile/projects/tokens";

describe('ProjectsService', () => {

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        MockModule(SxmobileProjectsDataAccessModule),
      ],
      providers: [
        SxmobileProjectsService,
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' }
      ],
    });
  });

  it('should be created', () => {
    const projectsService: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);
    expect(projectsService).toBeTruthy();
  });

  it('should get all of the projects', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    subject.getProjects(1,1).subscribe();

    const request = httpTestingController.expectOne( `${mobileProcurementURI}/projects?PageNumber=1&PageSize=1`);
    expect(request.request.method).toEqual('GET');
  });
});
