import { TestBed } from '@angular/core/testing';
import { HcuiProjectsFacade } from './projects.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';

describe('ProjectsFacade', () => {
  let projectsService: ProjectsService;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);

    TestBed.configureTestingModule({
      providers: [HcuiProjectsFacade, provideMockStore(), { provide: ProjectsService, useValue: projectsService }],
    });
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(HcuiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });
});
