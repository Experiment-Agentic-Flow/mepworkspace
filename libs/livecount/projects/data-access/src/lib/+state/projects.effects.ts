import { Injectable } from '@angular/core';
import { ProfilesService, ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import { LivecountProjectsFacade } from './projects.facade';
import * as LivecountProjectsActions from './projects.actions';

@Injectable()
export class LivecountProjectsEffects extends ProjectsEffects {
  createProjectFromJobCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountProjectsActions.createProjectFromJobCreation),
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
          switchMap((project: ProjectResponse) => {
            return of(LivecountProjectsActions.createProjectFromJobCreationSuccess(project));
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
