import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxmobileProjectsService } from './projects.service';
import { MockModule } from 'ng-mocks';
import { SxmobileProjectsDataAccessModule } from "@hcworkspace/sxmobile/projects/data-access";
import { ProjectsConfig } from "../config/projectsConfig";

describe('ProjectsService', () => {
  const config: ProjectsConfig = <any>{};

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        MockModule(SxmobileProjectsDataAccessModule),
      ],
      providers: [
        SxmobileProjectsService,
        { provide: ProjectsConfig, useFactory: () => config }
      ],
    });
  });

  it('should be created', () => {
    const projectsService: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);
    expect(projectsService).toBeTruthy();
  });

  it('should get all of the projects', () => {
    const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
    config.mobileProcurementURI = 'http://projects.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    subject.getAllProjects().subscribe();

    const request = httpTestingController.expectOne('http://projects.service/projects');
    expect(request.request.method).toEqual('GET');
  });
});
