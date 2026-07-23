import { provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/spdui/projects/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { ProjectDetailsResolverService } from './project-details-resolver.service';

describe('ProjectDetailsResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        ProjectDetailsResolverService,
        {
          provide: SharedProjectsDesktopUiProjectsFacade,
          useFactory: () =>
            MockService(SharedProjectsDesktopUiProjectsFacade, {
              selectedProject$: EMPTY,
              getProject() {},
            }),
        },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(ProjectDetailsResolverService);

    expect(service).toBeTruthy();
  });

  it('should emit true when the project is loaded properly', () => {
    const route = <any>{
      params: {
        projectId: 'projectIdTest',
      },
    };

    const sharedProjectsDesktopUiProjectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
    sharedProjectsDesktopUiProjectsFacade.selectedProject$ = of(<any>{});

    const getProjectSpy = jest.spyOn(sharedProjectsDesktopUiProjectsFacade, 'getProject');

    let emit = {};
    const service = TestBed.inject(ProjectDetailsResolverService);
    service.resolve(route, <any>{}).subscribe((result) => (emit = result));

    actions$.next(ProjectsActions.getProjectSuccess({ project: <any>{} }));

    expect(emit).toEqual(true);
    expect(getProjectSpy).toHaveBeenCalledWith('projectIdTest');
  });

  it('should emit false when there is an issue with getting the project', () => {
    const route = <any>{
      params: {
        projectId: 'projectIdTest',
      },
    };

    const sharedProjectsDesktopUiProjectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
    sharedProjectsDesktopUiProjectsFacade.selectedProject$ = of(<any>{});

    const getProjectSpy = jest.spyOn(sharedProjectsDesktopUiProjectsFacade, 'getProject');

    let emit = {};
    const service = TestBed.inject(ProjectDetailsResolverService);
    service.resolve(route, <any>{}).subscribe((result) => (emit = result));

    actions$.next(ProjectsActions.getProjectFailure({ errorMessage: '', projectId: 'id' }));

    expect(emit).toEqual(false);
    expect(getProjectSpy).toHaveBeenCalledWith('projectIdTest');
  });
});
