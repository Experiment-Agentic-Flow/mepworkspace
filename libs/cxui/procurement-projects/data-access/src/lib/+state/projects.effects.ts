import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { BomService } from '../services/bom.service';
import * as CxuiProjectsActions from './projects.actions';
import { CxuiProjectsFacade } from './projects.facade';

@Injectable()
export class CxuiProjectsEffects extends ProjectsEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected projectsFacade: CxuiProjectsFacade,
    private bomService: BomService
  ) {
    super(actions$, toastService, translocoService, projectsService, projectsFacade);
  }

  loadBoms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CxuiProjectsActions.loadBoms),
      switchMap((action) => {
        return this.bomService.getBoms(action.projectId).pipe(
          map((bomList) => {
            return CxuiProjectsActions.loadBomsSuccess({ boms: bomList });
          }),
          catchError((error) => {
            console.error('Boms Load Error', error);
            return of(CxuiProjectsActions.loadBomsFailure({ errorMessage: error }));
          })
        );
      })
    )
  );
}
