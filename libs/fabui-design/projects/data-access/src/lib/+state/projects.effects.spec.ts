import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/projects/models';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, firstValueFrom, of, throwError } from 'rxjs';
import { Action } from '@ngrx/store';

import * as ProjectsActions from './projects.actions';
import { ProjectsEffects } from './projects.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ProjectsService } from '../services/projects.service';

const iso = '2024-01-01T00:00:00.000Z';

const createProject = (overrides: Partial<Project> = {}): Project => ({
  id: '1',
  name: 'Demo Project',
  startDate: iso,
  location: 'Denver',
  status: ProjectStatus.Active,
  priority: ProjectPriority.High,
  description: 'Test project',
  materialType: 'steel',
  budget: 1000,
  spent: 100,
  estimatedCompletion: iso,
  completion: 20,
  teamSize: 5,
  ...overrides,
});

import { SearchResponse } from '@hcworkspace/fabui-design/shared/util';
import { ProjectAggregateStats } from '@hcworkspace/fabui-design/projects/models';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: ProjectsEffects;
  let projectsService: {
    getProjects: jest.Mock;
    createProject: jest.Mock;
    updateProject: jest.Mock;
    deleteProject: jest.Mock;
  };
  let toastService: { success: jest.Mock; error: jest.Mock };

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);

    projectsService = {
      getProjects: jest.fn(),
      createProject: jest.fn(),
      updateProject: jest.fn(),
      deleteProject: jest.fn(),
    };

    toastService = {
      success: jest.fn(),
      error: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ProjectsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
        { provide: MepToastService, useValue: toastService },
      ],
    });

    effects = TestBed.inject(ProjectsEffects);
  });

  it('should dispatch getProjectsSuccess when getProjects succeeds', async () => {
    const response: SearchResponse<Project, ProjectAggregateStats> = {
      data: [createProject({ id: '1' })],
      pagination: {
        pageIndex: 1,
        pageSize: 25,
        totalItems: 1,
        totalPages: 1,
        hasPrevious: true,
        hasNext: false,
      },
      meta: {
        totalActiveProjects: 1,
        totalAvgCompletion: 80,
      },
    };
    projectsService.getProjects.mockReturnValue(of(response));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ page: 2, pageSize: 25 }));
    const result = await resultPromise;

    expect(result).toEqual(
      ProjectsActions.getProjectsSuccess({
        response,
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
    expect(toastService.error).toHaveBeenCalledWith('Error retrieving projects - Boom', 'toastError-getProjects', 5000);
  });

  it('should flag append as false when requesting the first page', async () => {
    const response: SearchResponse<Project, ProjectAggregateStats> = {
      data: [createProject({ id: '42' })],
      pagination: {
        pageIndex: 0,
        pageSize: 10,
        totalItems: 1,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      },
      meta: {
        totalActiveProjects: 1,
        totalAvgCompletion: 50,
      },
    };
    projectsService.getProjects.mockReturnValue(of(response));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ pageSize: 10 }));
    const result = await resultPromise;

    expect(result).toEqual(
      ProjectsActions.getProjectsSuccess({
        response,
        append: false,
      })
    );
    expect(projectsService.getProjects).toHaveBeenCalledWith(undefined, 10);
  });

  it('should dispatch createProjectSuccess and toast success', async () => {
    const project = createProject({ id: '1' });
    projectsService.createProject.mockReturnValue(of(project));

    const resultPromise = firstValueFrom(effects.createProject$);
    actions$.next(ProjectsActions.createProject({ project }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.createProjectSuccess({ project }));
    expect(toastService.success).toHaveBeenCalledWith('Project created successfully');
  });

  it('should dispatch createProjectFailure and toast error', async () => {
    const error = { error: { title: 'Fail' } };
    projectsService.createProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.createProject$);
    actions$.next(ProjectsActions.createProject({ project: { name: 'test' } }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.createProjectFailure({ error }));
    expect(toastService.error).toHaveBeenCalledWith('Error creating project - Fail', 'toastError-createProject', 5000);
  });

  it('should dispatch updateProjectSuccess and toast success', async () => {
    const project = createProject({ id: '1', name: 'Updated' });
    projectsService.updateProject.mockReturnValue(of(project));

    const resultPromise = firstValueFrom(effects.updateProject$);
    actions$.next(ProjectsActions.updateProject({ id: '1', project: { name: 'Updated' } }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.updateProjectSuccess({ project }));
    expect(toastService.success).toHaveBeenCalledWith('Project updated successfully');
  });

  it('should dispatch updateProjectFailure and toast error', async () => {
    const error = { error: { title: 'UpdateFail' } };
    projectsService.updateProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.updateProject$);
    actions$.next(ProjectsActions.updateProject({ id: '1', project: { name: 'test' } }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.updateProjectFailure({ error }));
    expect(toastService.error).toHaveBeenCalledWith(
      'Error updating project - UpdateFail',
      'toastError-updateProject',
      5000
    );
  });

  it('should dispatch deleteProjectSuccess and toast success', async () => {
    const project = createProject({ id: '42', name: 'demo' });
    projectsService.deleteProject.mockReturnValue(of(void 0));

    const resultPromise = firstValueFrom(effects.deleteProject$);
    actions$.next(ProjectsActions.deleteProject({ project }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.deleteProjectSuccess({ project: { ...project } }));
    expect(toastService.success).toHaveBeenCalledWith('Project deleted successfully');
  });

  it('should dispatch deleteProjectFailure and toast error', async () => {
    const project = createProject({ id: '42' });
    const error = { error: { title: 'DeleteFail' } };
    projectsService.deleteProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.deleteProject$);
    actions$.next(ProjectsActions.deleteProject({ project }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.deleteProjectFailure({ error }));
    expect(toastService.error).toHaveBeenCalledWith(
      'Error deleting project - DeleteFail',
      'toastError-deleteProject',
      5000
    );
  });
});
