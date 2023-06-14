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
import { ContractorIntegrationService } from '../services/contractor-integration.service';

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
    private contractorIntegrationService: ContractorIntegrationService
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

  loadErpProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadErpProjects),
      switchMap((action) => {
        return this.contractorIntegrationService.getErpProjects(action.pageNumber, action.pageSize).pipe(
          map((erpProjects) => {
            return SxuiProjectsActions.loadErpProjectsSuccess({ erpProjects: erpProjects });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.loadErpProjectsFailure({ errorMessage: error }));
          })
        )
      })
    )
  );

  createBomDefinition$ = createEffect(() => 
    this.actions$.pipe(ofType(SxuiProjectsActions.createBomDefinition),
      switchMap((action) => {
        return this.bomService.createBomDefinition(action.createBomDefinitionRequest).pipe(
          map((bomDefinitionId) => {
            return SxuiProjectsActions.createBomDefinitionSuccess({bomDefinitionId: bomDefinitionId});
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.createBomDefinitionFailed({errorMessage: error}))
          })
        )
      })
    )
  );

  getBomFileUploadUrl$ = createEffect(() => 
    this.actions$.pipe(ofType(SxuiProjectsActions.getBomFileUploadUrl),
      switchMap((action) => {
        return this.bomService.getBomFileUploadUri(action.applicationName).pipe(
          map((uploadResponse) => {
            return SxuiProjectsActions.getBomFileUploadUrlSuccess({bomUploadResponse: uploadResponse})
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.getBomFileUploadUrlFailed({errorMessage: error}))
          })
        )
      })
    )
  );

  uploadBomFile$ = createEffect(() => 
    this.actions$.pipe(ofType(SxuiProjectsActions.uploadBomFile),
      switchMap((action) => {
        return this.bomService.uploadBomFile(action.url, action.bomMetaData, action.fileName).pipe(
          map((response) => {
            return SxuiProjectsActions.uploadBomFileSuccess()
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.uploadBomFileFailed({errorMessage: error}))
          })
        )
      })
    )
  );
}
