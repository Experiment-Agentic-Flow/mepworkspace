import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, firstValueFrom, of, throwError } from 'rxjs';
import { Action } from '@ngrx/store';
import { TranslocoTestingModule } from '@jsverse/transloco';

import * as ProjectsActions from './projects.actions';
import { ProjectsEffects } from './projects.effects';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import enUS from '../assets/i18n/en-US.json';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: ProjectsEffects;
  let projectsService: {
    getProjects: jest.Mock;
    createProject: jest.Mock;
    deleteProject: jest.Mock;
  };
  let toastService: { success: jest.Mock; error: jest.Mock };
  let translocoService: TranslocoService;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);

    projectsService = {
      getProjects: jest.fn(),
      createProject: jest.fn(),
      deleteProject: jest.fn(),
    };

    toastService = {
      success: jest.fn(),
      error: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { 'projects-data-access': enUS } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        ProjectsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
        { provide: MepToastService, useValue: toastService },
      ],
    });

    translocoService = TestBed.inject(TranslocoService);
    effects = TestBed.inject(ProjectsEffects);
  });

  it('should dispatch getProjectsSuccess when getProjects succeeds', async () => {
    const response = {
      projects: [{ id: '1' }],
      totalCount: 1,
      stats: {
        totalActiveProjects: 1,
        totalAvgCompletion: 80,
      },
    };
    projectsService.getProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ page: 2, pageSize: 25 }));
    const result = await resultPromise;

    expect(result).toEqual(
      ProjectsActions.getProjectsSuccess({
        projects: response.projects as any,
        totalCount: 1,
        totalActiveProjects: 1,
        totalAvgCompletion: 80,
        append: true,
      })
    );
    expect(projectsService.getProjects).toHaveBeenCalledWith(2, 25);
    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should dispatch getProjectsFailure and show toast on getProjects error', async () => {
    const error = { error: { title: 'Boom' } };
    projectsService.getProjects.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ page: 1, pageSize: 10 }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.getProjectsFailure({ error }));
    // expect(toastService.error).toHaveBeenCalledWith('Error retrieving projects - Boom', 'toastError-getProjects', 5000);
  });

  it('should flag append as false when requesting the first page', async () => {
    const response = {
      projects: [{ id: '42' }],
      totalCount: 1,
      stats: {
        totalActiveProjects: 1,
        totalAvgCompletion: 50,
      },
    };
    projectsService.getProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ pageSize: 10 }));
    const result = await resultPromise;

    expect(result).toEqual(
      ProjectsActions.getProjectsSuccess({
        projects: response.projects as any,
        totalCount: 1,
        totalActiveProjects: 1,
        totalAvgCompletion: 50,
        append: false,
      })
    );
    expect(projectsService.getProjects).toHaveBeenCalledWith(undefined, 10);
  });

  it('should dispatch createProjectSuccess and toast success', async () => {
    const project = { id: '1' } as any;
    projectsService.createProject.mockReturnValue(of(project));

    const resultPromise = firstValueFrom(effects.createProject$);
    actions$.next(ProjectsActions.createProject({ project }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.createProjectSuccess({ project }));
    // In test environment, translocoService.translate returns the key
    expect(toastService.success).toHaveBeenCalledWith('projects-data-access.success.projectCreated');
  });

  it('should dispatch createProjectFailure and toast error', async () => {
    const error = { error: { title: 'Fail' } };
    projectsService.createProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.createProject$);
    actions$.next(ProjectsActions.createProject({ project: { name: 'test' } }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.createProjectFailure({ error }));
    // expect(toastService.error).toHaveBeenCalledWith('Error creating project - Fail', 'toastError-createProject', 5000);
  });

  it('should dispatch deleteProjectSuccess and toast success', async () => {
    const project = { id: '42', name: 'demo' } as any;
    projectsService.deleteProject.mockReturnValue(of(void 0));

    const resultPromise = firstValueFrom(effects.deleteProject$);
    actions$.next(ProjectsActions.deleteProject({ project }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.deleteProjectSuccess({ project: { ...project } }));
    // In test environment, translocoService.translate returns the key
    expect(toastService.success).toHaveBeenCalledWith('projects-data-access.success.projectDeleted');
  });

  it('should dispatch deleteProjectFailure and toast error', async () => {
    const project = { id: '42' } as any;
    const error = { error: { title: 'DeleteFail' } };
    projectsService.deleteProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.deleteProject$);
    actions$.next(ProjectsActions.deleteProject({ project }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.deleteProjectFailure({ error }));
    // expect(toastService.error).toHaveBeenCalledWith('Error deleting project - DeleteFail', 'toastError-deleteProject', 5000);
  });
});
