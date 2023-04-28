import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { BomService } from '../services/bom.service';
import * as SxuiProjectsActions from './projects.actions';
import { SxuiProjectsFacade } from './projects.facade';
import { DistributorIntegrationService } from '../services/distributor-integration.service';
import { SignalRService } from '../services/create-bom-signalr.service';

@Injectable()
export class SxuiProjectsEffects extends ProjectsEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected projectsFacade: SxuiProjectsFacade,
    private bomService: BomService,
    private distributorIntegrationService: DistributorIntegrationService,
    private signalRService: SignalRService
  ) {
    super(actions$, toastService, translocoService, projectsService, projectsFacade);
  }

  loadBoms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadBoms),
      switchMap((action) => {
        return this.bomService.getBoms(action.projectId).pipe(
          map((bomList) => {
            return SxuiProjectsActions.loadBomsSuccess({ boms: bomList });
          }),
          catchError((error) => {
            console.error('Boms Load Error', error);
            return of(SxuiProjectsActions.loadBomsFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  loadErpRegistrations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadErpRegistrations),
      switchMap((action) => {
        return this.distributorIntegrationService.getErpRegistrations(action.distributorId, action.queryType).pipe(
          map((response) => {
            if(response.status === 204){
              return SxuiProjectsActions.loadErpRegistrationsFailure({errorMessage: 'No ErpRegistrations were found'});
            }

            return SxuiProjectsActions.loadErpRegistrationsSuccess();
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: error }))
          })
        );
      })
    )
  );

  loadBom$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadBom),
      switchMap((action) => {
        return this.bomService.getBom(action.bomId).pipe(
          map((bom) => {
            return SxuiProjectsActions.loadBomSuccess({ bom: bom });
          }),
          catchError((error) => {
            console.error('Bom Load Error', error);
            return of(SxuiProjectsActions.loadBomFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  createBoms$ = createEffect(() => 
  this.actions$.pipe(
    ofType(SxuiProjectsActions.createBom),
      switchMap((action) => {
        return this.bomService.createBom(action.bom).pipe(
          map((bom) => {
            return SxuiProjectsActions.createBomSuccess({ bomId: bom });
          }),
          catchError((error) => {
            console.error('Create Bom Error', error);
            return of(SxuiProjectsActions.createBomFailure({ errorMessage: error }));
          })
        );
      })
  ));

  submitBomFile$ = createEffect(() =>
  this.actions$.pipe(
    ofType(SxuiProjectsActions.submitFileToSignalR),
      switchMap((action) => {
        return this.signalRService.submitBomFileToSignalR(action.bomFile).pipe(
          map((bom) => {
            return SxuiProjectsActions.submitFileToSignalRSuccess({ bomId: bom });
          }),
          catchError((error) => {
            console.error('Create Bom Error', error);
            return of(SxuiProjectsActions.submitFileToSignalRFailure({ errorMessage: error }));
          })
        );
      })
  ));
}
