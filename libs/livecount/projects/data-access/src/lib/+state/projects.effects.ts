import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import {
  ProfilesService,
  ProjectsActions,
  ProjectsEffects,
  ProjectsService,
} from '@hcworkspace/shared/platform/projects/data-access';
import { Project, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import * as LivecountProjectsActions from './projects.actions';
import { LivecountProjectsFacade } from './projects.facade';

@Injectable()
export class LivecountProjectsEffects extends ProjectsEffects {
  createProjectForJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountProjectsActions.createProjectForJob),
      withLatestFrom(this.projectsFacade.connectLicenseId$),
      switchMap(([action, licenseId]) => {
        const project = {
          id: null,
          name: action.projectName,
          description: null,
          startDate: null,
          endDate: null,
          licenseId: licenseId,
        };

        return this.projectsService.createProject(project).pipe(
          switchMap((projectResponse: ProjectResponse) => {
            const project: Project = { ...projectResponse, currentUserRole: 'ADMIN' };
            return of(LivecountProjectsActions.createProjectForJobSuccess(project));
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('projects.saveProjectFailed'));
            return of(ProjectsActions.createProjectError());
          })
        );
      })
    )
  );

  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected profilesService: ProfilesService,
    protected projectsFacade: LivecountProjectsFacade
  ) {
    super(actions$, toastService, translocoService, projectsService, profilesService, projectsFacade);
  }
}
