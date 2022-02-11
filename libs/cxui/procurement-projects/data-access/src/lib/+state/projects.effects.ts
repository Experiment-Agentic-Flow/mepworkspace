import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions } from '@ngrx/effects';
import { CxuiProjectsFacade } from './projects.facade';

@Injectable()
export class CxuiProjectsEffects extends ProjectsEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected projectsFacade: CxuiProjectsFacade
  ) {
    super(actions$, toastService, translocoService, projectsService, projectsFacade);
  }
}
