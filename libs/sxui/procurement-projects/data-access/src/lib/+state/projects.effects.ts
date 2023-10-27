import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, Observable, of } from 'rxjs';
import {catchError, concatMap, map, mergeMap, switchMap, tap} from 'rxjs/operators';
import { BomService } from '../services/bom.service';
import * as SxuiProjectsActions from './projects.actions';
import { SxuiProjectsFacade } from './projects.facade';
import { DistributorIntegrationService } from '../services/distributor-integration.service';
import { ContractorIntegrationService } from '../services/contractor-integration.service';
import { CreateBomSignalRReceiverService } from '../services/create-bom-signalr-receiver.service';
import { ProfilesService } from 'libs/shared/platform/projects/data-access/src/lib/services/profiles.service';
import { CreateBomDefinitionRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class SxuiProjectsEffects extends ProjectsEffects {

  loadBoms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadBoms),
      concatMap((action) => {
        return this.bomService.getBoms(action.projectId, action.pageNumber, action.pageSize).pipe(
          switchMap(response => {
            if (response && response.items) {
              const requests = [];
              requests.push(of(response));
              if (response.totalPages > 1) {
                for (let currPage = 2; currPage <= response.totalPages; currPage++) {
                  requests.push(this.bomService.getBoms(action.projectId, currPage, action.pageSize));
                }
              }
              return forkJoin(requests).pipe(
                map((response: any) => {
                  if (response?.length) {
                    const items = [];
                    response.forEach(resp => items.push(...resp.items));
                    return SxuiProjectsActions.loadBomsSuccess({ response: { ...response[0], items } });
                  }
                  const errorMessage = response.map(resp => resp.body).join(' ');
                  return SxuiProjectsActions.loadBomsFailure({ errorMessage });
                }),
                catchError((error) => {
                  return of(SxuiProjectsActions.loadBomsFailure({ errorMessage: error }));
                })
              );
            }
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
      switchMap((action) => {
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
    this.actions$.pipe(ofType(SxuiProjectsActions.createBomDefinition),
    switchMap((action) => {
      return this.bomService.getBomFileUploadUri(action.createBomDefinitionRequest.applicationName, action.source).pipe(
        switchMap((uploadResponse) => {
          this.signalRService.createBomRequest.next(uploadResponse.metadata.sourceId);

          const createBomDefinitionRequest = {
            ...action.createBomDefinitionRequest,
            sourceId: uploadResponse.metadata.sourceId
          } as CreateBomDefinitionRequest;

          return this.bomService.createBomDefinition(createBomDefinitionRequest).pipe(switchMap((bomDefinitionId) => {
			      const metadata = {...uploadResponse.metadata};

			      if (action.createBomDefinitionRequest.costCode) {
              metadata.costCode = action.createBomDefinitionRequest.costCode;
            }

            return this.bomService.uploadBomFile(uploadResponse.sharedUploadUrl, metadata, action.file).pipe(
              // Required to make POST BomDefinition http request
              map(_ => { return of(bomDefinitionId); })
            );
          }))
        }),
        catchError((error: string) => of(error)),
        mergeMap((x: any) => {
          if (x instanceof Observable) {
            let receivedValue;
            x.subscribe(val => { receivedValue = val })
            return of(SxuiProjectsActions.createBomDefinitionSuccess({bomDefinitionId: receivedValue.bomDefinitionId}));
          } else {
            const response = x as HttpErrorResponse;
            return of(SxuiProjectsActions.createBomDefinitionFailed({errorMessage: response.statusText ?? response.message}));
          }
        })
      )
    })
    )
  );

  loadBomLines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SxuiProjectsActions.loadBomLines),
      switchMap((action) => {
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
      switchMap((action) => {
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

  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected profilesService: ProfilesService,
    protected projectsFacade: SxuiProjectsFacade,
    private bomService: BomService,
    private distributorIntegrationService: DistributorIntegrationService,
    private contractorIntegrationService: ContractorIntegrationService,
    public signalRService: CreateBomSignalRReceiverService
  ) {
    super(actions$, toastService, translocoService, projectsService, profilesService, projectsFacade);
  }
}
