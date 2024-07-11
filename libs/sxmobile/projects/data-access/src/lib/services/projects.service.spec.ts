import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '../services/projects.service';
import { MockModule } from 'ng-mocks';
import { SxmobileProjectsDataAccessModule } from "@hcworkspace/sxmobile/projects/data-access";

describe('ProjectsService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        MockModule(SxmobileProjectsDataAccessModule),
      ],
      providers: [
        ProjectsService,
      ],
    });
  });

  it('should be created', () => {
    const projectsService: ProjectsService = TestBed.inject(ProjectsService);
    expect(projectsService).toBeTruthy();
  });
});
