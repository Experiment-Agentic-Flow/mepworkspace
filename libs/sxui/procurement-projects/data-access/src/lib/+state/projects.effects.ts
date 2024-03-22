import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { combineLatest, forkJoin, of, throwError } from 'rxjs';
import { catchError, concatMap, filter, map, mergeMap, retryWhen, switchMap, tap, timeout} from 'rxjs/operators';
import { BomService } from '../services/bom.service';
import * as SxuiProjectsActions from './projects.actions';
import { SxuiProjectsFacade } from './projects.facade';
import { DistributorIntegrationService } from '../services/distributor-integration.service';
import { ContractorIntegrationService } from '../services/contractor-integration.service';
import { ContentProcurementSignalrReceiverService } from '../services/content-procurement-signalr-receiver.service';
import { ProfilesService } from 'libs/shared/platform/projects/data-access/src/lib/services/profiles.service';
import { CreateBomDefinitionRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { HttpErrorResponse } from '@angular/common/http';
import { ContentPricingManagerService } from '../services/content-pricing-manager-service';
import { ProcurementProjectsService } from '../services/procurement-projects.service';

@Injectable()
export class SxuiProjectsEffects extends ProjectsEffects {

  loadBoms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadBoms),
      concatMap((action) => {
        return this.bomService.getBoms(action.projectId, action.pageNumber, action.pageSize).pipe(
          map((boms) => {
            return SxuiProjectsActions.loadBomsSuccess({ boms: boms });
          }),
          catchError((error) => {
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
            if (response.status === 204) {
              return SxuiProjectsActions.loadErpRegistrationsFailure({
                errorMessage: 'No ErpRegistrations were found',
              });
            }

            return SxuiProjectsActions.loadErpRegistrationsSuccess();
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: error }));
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

  createNewBom$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.addNewBom),
      concatMap((action) => {
        return this.bomService.addNewBom(action.bom).pipe(
          map(({ bomId }) => {
            return SxuiProjectsActions.addNewBomSuccess({ bomId });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.addNewBomFailed({ errorMessage: error }));
          })
        );
      })
    )
  );

  createBomDefinition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.createBomDefinition),
      switchMap((action) => this.handleCreateBomDefinition(action))
    )
  );

  loadBomLines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadBomLines),
      concatMap((action) => {
        return this.bomService.getBomLinesByBomId(action.bomId, action.pageNumber, action.pageSize).pipe(
          map((bomLines) => {
            return SxuiProjectsActions.loadBomLinesSuccess({ bomLines });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.loadBomLinesFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  loadBomLinesBatch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadBomLinesBatch),
      concatMap((action) => {
        return this.bomService.getBomLinesByBomLineIds(action.request).pipe(
          map((batchResponse) => {
            if(batchResponse.missingCount === 0) {
              return SxuiProjectsActions.loadBomLinesBatchSuccess({ batchResponse });
            }

            return SxuiProjectsActions.loadBomLinesBatchFailure({ errorMessage: `Were missed ${batchResponse.missingCount} items in the GET operation.` });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.loadBomLinesBatchFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  updateBomLine$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.updateBomLine),
      concatMap((action) => {
        return this.bomService.updateBomLine(action.bomLineId, action.operations).pipe(
          map((response) => {
            if(response.status === 204) {
              return SxuiProjectsActions.updateBomLineSuccess();
            }

            return SxuiProjectsActions.updateBomLineFailure({ errorMessage: response.body });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.updateBomLineFailure({ errorMessage: error }));
          })
        )
      })
    )
  );

  addNewBomLines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.addNewBomLines),
      concatMap((action) => {
        return this.bomService.addNewBomLines(action.value, action.bomId).pipe(
          map((response) => {
            if(response.status === 201) {
              return SxuiProjectsActions.addNewBomLinesSuccess();
            }

            return SxuiProjectsActions.addNewBomLinesFailure({ errorMessage: response.body });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.addNewBomLinesFailure({ errorMessage: error }));
          })
        )
      })
    )
  );

  deleteBomLines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.deleteBomLines),
      concatMap((action) => {
        const requests = [];
        action.bomLineIds.forEach(id => requests.push(this.bomService.deleteBomLine(id)));
        return forkJoin(requests).pipe(
          map((response: any) => {
            if(response.every(resp => resp.status === 204)) {
              return SxuiProjectsActions.deleteBomLinesSuccess({ bomLineIds: action.bomLineIds });
            }
            const errorMessage = response.map(resp => resp.body).join(' ');
            return SxuiProjectsActions.deleteBomLinesFailure({ errorMessage });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.deleteBomLinesFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  deleteBom$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.deleteBom),
      switchMap((action) => {
        return this.bomService.deleteBom(action.bomId).pipe(
          map((response) => {
            if (response.status === 204) {
              return SxuiProjectsActions.deleteBomSuccess({ bomId: action.bomId });
            } else  {
              return SxuiProjectsActions.deleteBomFailure({ errorMessage: '' });
            }
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.deleteBomFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  assignProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.assignProject),
      switchMap((action) => {
        return this.procurementProjectsService.assignProject(action.bomId, action.projectId).pipe(
          map(() => {
            return SxuiProjectsActions.assignProjectSuccess();
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.assignProjectFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  refreshPrices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.refreshPrices),
      switchMap((action) => {
        return this.contentPricingManagerService.refreshPrices(action.refreshItemsRequest).pipe(
          map((response) => {
            return SxuiProjectsActions.refreshPricesSuccess({ pricingRequestId: response.pricingRequestId });
          }),
          catchError((error) => {
            return of(SxuiProjectsActions.refreshPricesFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  private handleCreateBomDefinition(action) {
    return combineLatest([
      this.signalRService.signalRConnected$,
      this.getBomFileUploadData(action)
    ]).pipe(
      filter(([signalRConnected, _]) => { return signalRConnected }),
      switchMap(([_, uploadResponse]) =>
        this.uploadBomFileAndCreateBomDefinition(action, uploadResponse)
      ),
      mergeMap((result) => this.handleCreateBomDefinitionResult(result)),
      catchError((error) => this.handleCreateBomDefinitionResult(error))
    );
  }

  private getBomFileUploadData(action) {
    return this.bomService
      .getBomFileUploadUri(action.createBomDefinitionRequest.applicationName, action.source)
      .pipe(
        timeout(15000),
        retryWhen(errors =>
          errors.pipe(
            mergeMap((error, index) => {
              if (error.name === 'TimeoutError' && index < 1) {
                return of(error);
              } else {
                return throwError(error);
              }
            })
          )
        ),
        tap((uploadResponse) => {
          this.signalRService.createBomRequest.next(uploadResponse.metadata.sourceId);
        })
      );
  }

  private uploadBomFileAndCreateBomDefinition(action, uploadResponse) {
    const createBomDefinitionRequest: CreateBomDefinitionRequest = {
      ...action.createBomDefinitionRequest,
      sourceId: uploadResponse.metadata.sourceId,
    };

    const uploadBomFileMetadata = {...uploadResponse.metadata};

    if (action.createBomDefinitionRequest.costCode) {
      uploadBomFileMetadata.costCode = action.createBomDefinitionRequest.costCode;
    }

    return this.bomService
      .createBomDefinition(createBomDefinitionRequest)
      .pipe(
        switchMap((bomDefinitionId) =>
          this.bomService
            .uploadBomFile(
              uploadResponse.sharedUploadUrl,
              uploadBomFileMetadata,
              action.file
            )
            .pipe(
              map(() => bomDefinitionId),
              catchError((error) => of(error))
            )
        )
      );
  }

  private handleCreateBomDefinitionResult(result) {
    if (result instanceof HttpErrorResponse) {
      return of(SxuiProjectsActions.createBomDefinitionFailed({ errorMessage: result.statusText }));
    } else {
      const bomDefinitionId = result as string;
      return of(SxuiProjectsActions.createBomDefinitionSuccess({ bomDefinitionId }));
    }
  }

  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected procurementProjectsService: ProcurementProjectsService,
    protected profilesService: ProfilesService,
    protected projectsFacade: SxuiProjectsFacade,
    private bomService: BomService,
    private distributorIntegrationService: DistributorIntegrationService,
    private contractorIntegrationService: ContractorIntegrationService,
    private contentPricingManagerService: ContentPricingManagerService,
    public signalRService: ContentProcurementSignalrReceiverService
  ) {
    super(actions$, toastService, translocoService, projectsService, profilesService, projectsFacade);
  }
}
