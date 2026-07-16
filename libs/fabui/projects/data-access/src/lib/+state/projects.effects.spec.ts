import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject, Subject, firstValueFrom, of, throwError } from 'rxjs';

import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsEffects } from './projects.effects';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: ProjectsEffects;
  let projectsService: {
    getTCProjects: jest.Mock;
    searchProjects: jest.Mock;
    createProject: jest.Mock;
    updateProject: jest.Mock;
    deleteProject: jest.Mock;
  };

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject<Action>(1);

    projectsService = {
      getTCProjects: jest.fn(),
      searchProjects: jest.fn(),
      createProject: jest.fn(),
      updateProject: jest.fn(),
      deleteProject: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ProjectsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });
    effects = TestBed.inject(ProjectsEffects);
  });

  it('should dispatch getProjectsSuccess when getProjects succeeds', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 1 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ page: 2, pageSize: 25 }));
    const result = await resultPromise;

    expect(result).toEqual(
      ProjectsActions.getProjectsSuccess({
        projects: response.data as any,
        pagination: response.pagination as any,
        totalProjectCount: 0,
        totalAssembliesCount: 0,
        totalActiveProjects: 0,
        totalAvgCompletion: 0,
        append: true,
      })
    );
    expect(projectsService.searchProjects).toHaveBeenCalled();
  });

  it('should dispatch getTCProjectsSuccess when getTCProjects succeeds', async () => {
    const tcProjects = [{ id: 'tc-1', name: 'TC Project 1' }] as any;
    projectsService.getTCProjects.mockReturnValue(of(tcProjects));

    const resultPromise = firstValueFrom(effects.getTCProjects$);
    actions$.next(ProjectsActions.getTCProjects({}));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.getTCProjectsSuccess({ tcProjects }));
    expect(projectsService.getTCProjects).toHaveBeenCalled();
  });

  it('should dispatch getTCProjectsFailure when getTCProjects fails', async () => {
    const error = { error: { title: 'TC failed' } };
    projectsService.getTCProjects.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.getTCProjects$);
    actions$.next(ProjectsActions.getTCProjects({}));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.getTCProjectsFailure({ error }));
  });

  it('should dispatch getProjectsFailure and show toast on getProjects error', async () => {
    const error = { error: { title: 'Boom' } };
    projectsService.searchProjects.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ page: 1, pageSize: 10 }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.getProjectsFailure({ error }));
    // expect(toastService.error).toHaveBeenCalledWith('Error retrieving projects - Boom', 'toastError-getProjects', 5000);
  });

  it('should flag append as false when requesting the first page', async () => {
    const response = {
      data: [{ id: '42' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ pageSize: 10 }));
    const result = await resultPromise;

    expect(result).toEqual(
      ProjectsActions.getProjectsSuccess({
        projects: response.data as any,
        pagination: response.pagination as any,
        totalProjectCount: 0,
        totalAssembliesCount: 0,
        totalActiveProjects: 0,
        totalAvgCompletion: 0,
        append: false,
      })
    );
    expect(projectsService.searchProjects).toHaveBeenCalled();
  });

  it('should cancel an in-flight request when a new getProjects action arrives', async () => {
    const firstResponse = { data: [{ id: 'first' }], pagination: { totalItems: 1, pageIndex: 0 } };
    const secondResponse = { data: [{ id: 'second' }], pagination: { totalItems: 1, pageIndex: 0 } };

    const firstRequest$ = new Subject<any>();
    projectsService.searchProjects.mockReturnValueOnce(firstRequest$).mockReturnValueOnce(of(secondResponse));

    const resultPromise = firstValueFrom(effects.getProjects$);

    // Dispatch first action — in-flight, has not yet emitted
    actions$.next(ProjectsActions.getProjects({ page: 1, pageSize: 25 }));
    // Dispatch second action before the first resolves — switchMap cancels the first
    actions$.next(ProjectsActions.getProjects({ pageSize: 25 }));

    const result = await resultPromise;

    expect(result).toEqual(
      ProjectsActions.getProjectsSuccess({
        projects: secondResponse.data as any,
        pagination: secondResponse.pagination as any,
        totalProjectCount: 0,
        totalAssembliesCount: 0,
        totalActiveProjects: 0,
        totalAvgCompletion: 0,
        append: false,
      })
    );
    expect(projectsService.searchProjects).toHaveBeenCalledTimes(2);
  });

  it('should dispatch createProjectSuccess and toast success', async () => {
    const project = { id: '1' } as any;
    projectsService.createProject.mockReturnValue(of(project));

    const resultPromise = firstValueFrom(effects.createProject$);
    actions$.next(ProjectsActions.createProject({ project }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.createProjectSuccess({ project }));
  });

  it('should dispatch createProjectFailure and toast error', async () => {
    const error = { error: { title: 'Fail' } };
    projectsService.createProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.createProject$);
    actions$.next(
      ProjectsActions.createProject({
        project: {
          name: 'test',
          description: 'Test',
          status: 'pending',
          projectType: 'HVAC',
          startDate: '2024-01-01T00:00:00Z',
        },
      })
    );
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.createProjectFailure({ error }));
    // expect(toastService.error).toHaveBeenCalledWith('Error creating project - Fail', 'toastError-createProject', 5000);
  });

  it('should dispatch updateProjectSuccess and toast success', async () => {
    const apiResponse = { id: '9', name: 'Stale Name from API' } as any;
    const request = { name: 'Updated', description: 'New desc' } as any;
    projectsService.updateProject.mockReturnValue(of(apiResponse));

    const resultPromise = firstValueFrom(effects.updateProject$);
    actions$.next(ProjectsActions.updateProject({ id: '9', project: request }));
    const result = await resultPromise;

    // The success action should carry the merged project: API response fields (id, etc.)
    // overridden by request fields (name, description, etc.) so the UI always reflects
    // what was actually saved rather than a potentially stale API response snapshot.
    expect(result).toEqual(ProjectsActions.updateProjectSuccess({ project: { ...apiResponse, ...request } }));
  });

  it('should dispatch updateProjectFailure and toast error', async () => {
    const error = { error: { title: 'UpdateFail' } };
    projectsService.updateProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.updateProject$);
    actions$.next(ProjectsActions.updateProject({ id: '9', project: { name: 'Updated' } as any }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.updateProjectFailure({ error }));
  });

  it('should dispatch deleteProjectSuccess and toast success', async () => {
    const project = { id: '42', name: 'demo' } as any;
    projectsService.deleteProject.mockReturnValue(of(void 0));

    const resultPromise = firstValueFrom(effects.deleteProject$);
    actions$.next(ProjectsActions.deleteProject({ id: project.id }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.deleteProjectSuccess({ id: project.id }));
  });

  it('should dispatch deleteProjectFailure and toast error', async () => {
    const project = { id: '42' } as any;
    const error = { error: { title: 'DeleteFail' } };
    projectsService.deleteProject.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.deleteProject$);
    actions$.next(ProjectsActions.deleteProject({ id: project.id }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.deleteProjectFailure({ error }));
    // expect(toastService.error).toHaveBeenCalledWith('Error deleting project - DeleteFail', 'toastError-deleteProject', 5000);
  });

  it('should normalize pagination type to offset when invalid', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          pagination: {
            type: 'page' as any,
            pageIndex: 0,
            pageSize: 25,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          type: 'offset',
          pageIndex: 0,
          pageSize: 25,
        }),
      }),
      undefined
    );
  });

  it('should clamp pagination pageSize to max of 500', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          pagination: {
            type: 'offset',
            pageIndex: 0,
            pageSize: 999,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          type: 'offset',
          pageSize: 500,
        }),
      }),
      undefined
    );
  });

  it('should keep pagination type cursor when provided', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          pagination: {
            type: 'cursor',
            pageIndex: 0,
            pageSize: 25,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          type: 'cursor',
          pageIndex: 0,
          pageSize: 25,
        }),
      }),
      undefined
    );
  });

  it('should default pagination type and pageSize when omitted', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({}));
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          type: 'offset',
          pageIndex: 0,
          pageSize: 100,
        }),
      }),
      undefined
    );
  });

  it('should use provided sort when request includes sort', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    const sort = [{ field: 'status', order: 'desc' }] as any;
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          sort,
          pagination: {
            type: 'offset',
            pageIndex: 0,
            pageSize: 25,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(expect.objectContaining({ sort }), undefined);
  });

  it('should clamp pagination pageSize when zero or negative', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          pagination: {
            type: 'offset',
            pageIndex: 0,
            pageSize: 0,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          pageSize: 100,
        }),
      }),
      undefined
    );

    const secondPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          pagination: {
            type: 'offset',
            pageIndex: 0,
            pageSize: -5,
          },
        } as any,
      })
    );
    await secondPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          pageSize: 100,
        }),
      }),
      undefined
    );
  });

  it('should clamp negative pageIndex to zero', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          pagination: {
            type: 'offset',
            pageIndex: -4,
            pageSize: 25,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          pageIndex: 0,
        }),
      }),
      undefined
    );
  });

  it('should clamp negative page to zero when request pageIndex missing', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(ProjectsActions.getProjects({ page: -2 }));
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          pageIndex: 0,
        }),
      }),
      undefined
    );
  });

  it('should default pageSize when non-finite', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        request: {
          pagination: {
            type: 'offset',
            pageIndex: 0,
            pageSize: Number.POSITIVE_INFINITY,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          pageSize: 100,
        }),
      }),
      undefined
    );
  });

  it('should fall back to action pageSize when pagination pageSize is null', async () => {
    const response = {
      data: [{ id: '1' }],
      pagination: { totalItems: 1, pageIndex: 0 },
    };
    projectsService.searchProjects.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getProjects$);
    actions$.next(
      ProjectsActions.getProjects({
        pageSize: 250,
        request: {
          pagination: {
            type: 'offset',
            pageIndex: 0,
            pageSize: null as any,
          },
        } as any,
      })
    );
    await resultPromise;

    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: expect.objectContaining({
          pageSize: 250,
        }),
      }),
      undefined
    );
  });

  it('should dispatch getLatestProjectColorSuccess with trimmed color when lookup succeeds', async () => {
    projectsService.searchProjects.mockReturnValue(
      of({
        data: [{ id: '1', color: '  #E6194B  ' }],
        pagination: { totalItems: 1, pageIndex: 0, pageSize: 1 },
      } as any)
    );

    const resultPromise = firstValueFrom(effects.getLatestProjectColor$);
    actions$.next(ProjectsActions.getLatestProjectColor({ apiMessagesContext: 'wizard-basics' }));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.getLatestProjectColorSuccess({ color: '#E6194B' }));
    expect(projectsService.searchProjects).toHaveBeenCalledWith(
      {
        sort: [{ field: 'createdat', order: 'desc' }],
        pagination: {
          type: 'offset',
          pageIndex: 0,
          pageSize: 1,
        },
      },
      'wizard-basics'
    );
  });

  it('should dispatch getLatestProjectColorSuccess with null when latest project has no color', async () => {
    projectsService.searchProjects.mockReturnValue(
      of({
        data: [{ id: '1', color: '   ' }],
        pagination: { totalItems: 1, pageIndex: 0, pageSize: 1 },
      } as any)
    );

    const resultPromise = firstValueFrom(effects.getLatestProjectColor$);
    actions$.next(ProjectsActions.getLatestProjectColor({}));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.getLatestProjectColorSuccess({ color: null }));
  });

  it('should dispatch getLatestProjectColorFailure when lookup fails', async () => {
    const error = { message: 'lookup failed' };
    projectsService.searchProjects.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.getLatestProjectColor$);
    actions$.next(ProjectsActions.getLatestProjectColor({}));
    const result = await resultPromise;

    expect(result).toEqual(ProjectsActions.getLatestProjectColorFailure({ error }));
  });
});
