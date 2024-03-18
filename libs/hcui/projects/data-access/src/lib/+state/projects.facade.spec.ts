import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { HcuiProjectsFacade } from './projects.facade';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let projectsService: ProjectsService;
  let projectsFacade: HcuiProjectsFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HcuiProjectsFacade,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });

    projectsFacade = TestBed.inject(HcuiProjectsFacade);
  });

  it('should be created', () => {
    expect(projectsFacade).toBeTruthy();
  });
});
