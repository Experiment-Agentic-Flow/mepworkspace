import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { LivecountProjectsFacade } from './projects.facade';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let projectsService: ProjectsService;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);

    TestBed.configureTestingModule({
      providers: [
        LivecountProjectsFacade,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(LivecountProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });
});
