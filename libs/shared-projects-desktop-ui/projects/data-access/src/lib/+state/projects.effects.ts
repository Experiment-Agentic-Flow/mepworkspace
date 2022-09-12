import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions } from '@ngrx/effects';
import { SharedProjectsDesktopUiProjectsFacade } from './projects.facade';

@Injectable()
export class SharedProjectsDesktopUiProjectsEffects extends ProjectsEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected projectsFacade: SharedProjectsDesktopUiProjectsFacade,
  ) {
    super(actions$, toastService, translocoService, projectsService, projectsFacade);
  }
}
