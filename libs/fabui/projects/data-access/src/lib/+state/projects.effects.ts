import { Injectable, inject } from '@angular/core';
import { Project, SearchProjectsRequest, SortField } from '@hcworkspace/fabui/projects/models';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of, switchMap } from 'rxjs';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';

@Injectable()
export class ProjectsEffects {
  private readonly actions$ = inject(Actions);
  private readonly projectsService = inject(ProjectsService);

  getTCProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getTCProjects),
      mergeMap(() =>
        this.projectsService.getTCProjects().pipe(
          map((tcProjects) => ProjectsActions.getTCProjectsSuccess({ tcProjects })),
          catchError((error) => of(ProjectsActions.getTCProjectsFailure({ error })))
        )
      )
    )
  );

  getProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getProjects),
      switchMap((action) =>
        this.projectsService.searchProjects(this.buildSearchRequest(action), action.apiMessagesContext).pipe(
          map((response) => {
            return ProjectsActions.getProjectsSuccess({
              projects: response.data ?? [],
              pagination: response.pagination || {},
              append: (action.request?.pagination?.pageIndex ?? this.getPageIndex(action)) > 0,
              totalProjectCount: response.totalProjectCount ?? 0,
              totalAssembliesCount: response.totalAssembliesCount ?? 0,
              totalActiveProjects: response.totalActiveProjects ?? 0,
              totalAvgCompletion: response.totalAvgCompletion ?? 0,
            });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error retrieving projects - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-getProjects', 5000);
            return of(ProjectsActions.getProjectsFailure({ error }));
          })
        )
      )
    )
  );

  getLatestProjectColor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getLatestProjectColor),
      switchMap((action) =>
        this.projectsService
          .searchProjects(
            {
              sort: [
                {
                  field: 'createdat',
                  order: 'desc',
                },
              ],
              pagination: {
                type: 'offset',
                pageIndex: 0,
                pageSize: 1,
              },
            },
            action.apiMessagesContext
          )
          .pipe(
            map((response) => {
              const color = response.data?.[0]?.color?.trim() || null;
              return ProjectsActions.getLatestProjectColorSuccess({ color });
            }),
            catchError((error) => of(ProjectsActions.getLatestProjectColorFailure({ error })))
          )
      )
    )
  );

  getProjectById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getProjectById),
      mergeMap((action) =>
        this.projectsService.getProjectById(action.id, action.apiMessagesContext).pipe(
          map((project) => ProjectsActions.getProjectByIdSuccess({ project })),
          catchError((error) => of(ProjectsActions.getProjectByIdFailure({ error })))
        )
      )
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProject),
      mergeMap((action) =>
        this.projectsService.createProject(action.project, action.apiMessagesContext).pipe(
          map((project) => {
            return ProjectsActions.createProjectSuccess({ project });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error creating project - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-createProject', 5000);
            return of(ProjectsActions.createProjectFailure({ error }));
          })
        )
      )
    )
  );

  updateProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.updateProject),
      mergeMap((action) =>
        this.projectsService.updateProject(action.id, action.project, action.apiMessagesContext).pipe(
          map((project) => {
            // Merge request fields over the API response to ensure the UI reflects the saved
            // changes immediately. The API response may return stale data (e.g. a cached
            // pre-update snapshot), while the request contains exactly what was persisted.
            const merged = { ...project, ...action.project } as Project;
            return ProjectsActions.updateProjectSuccess({ project: merged });
          }),
          catchError((error) => {
            return of(ProjectsActions.updateProjectFailure({ error }));
          })
        )
      )
    )
  );

  deleteProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteProject),
      mergeMap((action) =>
        this.projectsService.deleteProject(action.id, action.apiMessagesContext).pipe(
          map(() => {
            return ProjectsActions.deleteProjectSuccess({ id: action.id });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error deleting project - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-deleteProject', 5000);
            return of(ProjectsActions.deleteProjectFailure({ error }));
          })
        )
      )
    )
  );

  private buildSearchRequest(action: {
    page?: number;
    pageSize?: number;
    request?: Partial<SearchProjectsRequest>;
  }): SearchProjectsRequest {
    const pagination = action.request?.pagination;
    const pageIndex = this.getPageIndex(action);
    const pageSize = this.getPageSize(action);
    const type = this.normalizePaginationType(pagination?.type);
    const sort: SortField[] | null | undefined = action.request?.sort ?? [
      {
        field: 'name',
        order: 'asc',
      },
    ];

    return {
      search: action.request?.search,
      sort,
      pagination: {
        type,
        pageIndex,
        pageSize,
        totalItems: pagination?.totalItems,
      },
    };
  }

  private normalizePaginationType(type?: string): string {
    if (!type) {
      return 'offset';
    }

    const normalized = type.toLowerCase();
    if (normalized === 'offset' || normalized === 'cursor') {
      return normalized;
    }

    return 'offset';
  }

  private getPageSize(action: { pageSize?: number; request?: Partial<SearchProjectsRequest> }): number {
    const requestSize = action.request?.pagination?.pageSize;
    if (requestSize !== undefined && requestSize !== null) {
      return this.clampPageSize(requestSize);
    }

    return this.clampPageSize(action.pageSize ?? 100);
  }

  private clampPageSize(pageSize: number): number {
    if (!Number.isFinite(pageSize)) {
      return 100;
    }

    const safe = Math.trunc(pageSize);
    if (safe <= 0) {
      return 100;
    }

    return Math.min(safe, 500);
  }

  private getPageIndex(action: { page?: number; request?: Partial<SearchProjectsRequest> }): number {
    const requestIndex = action.request?.pagination?.pageIndex;
    if (requestIndex !== undefined && requestIndex !== null) {
      return Math.max(0, requestIndex);
    }

    const page = action.page ?? 1;
    return Math.max(0, page - 1);
  }
}
