import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, delay, filter, map, mergeMap, switchMap } from 'rxjs/operators';
import { concat, forkJoin, from, merge, Observable, of } from 'rxjs';
import { AddModelDetails, AddModelVersionDetails, ConnectFileVersion, Model3D } from '@hcworkspace/livecount/models/model';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import {
  createSignalRHub,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { DeleteModelsStatus } from '../models/delete-models-status.model';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
};

@Injectable()
export class ModelsEffects {
  constructor(
    private actions$: Actions,
    private modelsService: ModelsService,
    private readonly estimatesApi: EstimatesApi,
    private readonly authenticateApi: AuthenticateApi,
    private readonly customerApi: CustomerApi,
    @Inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI) private model3DQuantityTakeoffBaseURI: string
  ) {}

  private blobToBase64(blob: Blob): Observable<string> {
    return new Observable<string>((observer) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        observer.next(reader.result as string);
        observer.complete();
      };
      reader.onerror = (err) => observer.error(err);
    });
  }

  private getDeleteModelsGroupId(): string {
    return `${this.customerApi.selectedCustomerId()}_${this.authenticateApi.userId()}_${this.estimatesApi.selectedEstimateId()}_DELETE_MODELS`;
  }

  private getDeleteModelsHub(): any {
    const groupId = this.getDeleteModelsGroupId();
    return {
      url: `${this.model3DQuantityTakeoffBaseURI}/deletemodelshub?groupId=${groupId}`,
      hubName: 'DeleteModelsHub',
    };
  }

  loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap((_action) => {
        return this.modelsService.loadModels(_action.estimateId, _action.includeFileDownloadURL).pipe(
          switchMap((models) => {
            const modelsLoadedAction = of(ModelsActions.modelsLoaded({ models }));

            if (!_action.checkNewVersionAvailability) {
              return modelsLoadedAction;
            }

            if (!models.length) {
              return concat(
                modelsLoadedAction,
                of(ModelsActions.checkVersionAvailability({ fileVersions: [] }))
              );
            }

            const checks$ = models.map((model) => {
              const resolvedConnectFileId = (
                model.versions?.length
                  ? model.versions.reduce((lowest, v) => (v.versionNumber < lowest.versionNumber ? v : lowest))
                  : model.activeVersion
              ).connectFileId;

              return this.modelsService.getFileVersions(resolvedConnectFileId).pipe(
                map((tcVersions) => ({ modelId: model.id, tcVersions })),
                catchError(() => of(null))
              );
            });

            return concat(
              modelsLoadedAction,
              forkJoin(checks$).pipe(
                map((results) =>
                  results.filter((r) => r != null && r.tcVersions.length > 1)
                ),
                map((fileVersions) => ModelsActions.checkVersionAvailability({ fileVersions }))
              )
            );
          }),
          catchError((error) => of(ModelsActions.modelsLoadError(error)))
        );
      })
    )
  );

  deleteModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.deleteModels),
      switchMap((_action) => {
        return this.modelsService
          .deleteModels(this.estimatesApi.selectedEstimateId(), this.getDeleteModelsGroupId(), _action.modelIds)
          .pipe(
            map(() => ({ type: 'NO_ACTION' })),
            catchError((error) => {
              return of(ModelsActions.deleteModelsFailure({ error }));
            })
          );
      })
    )
  );

  createDeleteModelsConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createDeleteModelsSignalRConnection),
      switchMap(() => {
        const hub = {
          ...this.getDeleteModelsHub(),
          automaticReconnect: true,
        };
        return of(ngrxSignalr.createSignalRHub(hub));
      })
    )
  );

  disconnectDeleteModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.disconnectDeleteModelsSignalR),
      switchMap(() => {
        return of(ngrxSignalr.stopSignalRHub(this.getDeleteModelsHub()));
      })
    )
  );

  listenToDeleteModelsEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.getDeleteModelsHub().hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onDeleteModelsSuccess$ = hub.on(DeleteModelsStatus.DeleteModelsSuccess).pipe(
          map((value: string[]) => {
            return ModelsActions.deleteModelsSuccess({ modelIds: value });
          })
        );

        const onDeleteModelsFailure$ = hub.on(DeleteModelsStatus.DeleteModelsFailure).pipe(
          map((error: string) => {
            return ModelsActions.deleteModelsFailure({ error });
          })
        );

        return merge(onDeleteModelsSuccess$, onDeleteModelsFailure$, of(ngrxSignalr.startSignalRHub(hub)));
      })
    )
  );

  add3DModelAndTakeoffItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModel),
      switchMap((_action) => {
        const model = _action.model;
        const { connectFileId, versionId } = model;

        // Retrieve context IDs from APIs
        const estimateId = this.estimatesApi.selectedEstimateId();
        const customerId = this.customerApi.selectedCustomerId();

        // First, fetch the thumbnail using connectFileId and versionId
        return from(this.modelsService.loadConnectFileThumbnail(connectFileId, versionId)).pipe(
          mergeMap((blob) => this.blobToBase64(blob)),
          // Then add the model with the fetched thumbnail and context IDs
          switchMap((thumbnailPath) =>
            this.modelsService.addModel({ ...model, thumbnailPath, estimateId, customerId }).pipe(
              concatMap((addModelResponse) => {
                const isSuccess = addModelResponse != null;
                const addSuccessAction = ModelsActions.addModelSuccess({ isSuccess, model: addModelResponse });

                // If model already converted, clear progress after showing 100%
                if (addModelResponse?.activeVersion?.isModelConverted === true) {
                  return concat(
                    of(addSuccessAction),
                    of(ModelsActions.updateModelConversionInProgress({ percentage: undefined })).pipe(delay(50))
                  );
                }

                return of(addSuccessAction);
              })
            )
          ),
          catchError((error) => {
            return of(ModelsActions.addModelError(error));
          })
        );
      })
    )
  );

  addModelVersion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModelVersion),
      switchMap((_action) => {
        const details = _action.details;
        const { connectFileId, versionId } = details;

        // First, fetch the thumbnail using connectFileId and versionId
        return from(this.modelsService.loadConnectFileThumbnail(connectFileId, versionId)).pipe(
          mergeMap((blob) => this.blobToBase64(blob)),
          // Then add the model version with the fetched thumbnail
          switchMap((thumbnailPath) =>
            this.modelsService.addModelVersion({ ...details, thumbnailPath }).pipe(
              concatMap((response) => {
                const successAction = ModelsActions.addModelVersionSuccess({ model: response });

                // If model already converted, clear progress after showing 100%
                if (response?.activeVersion?.isModelConverted === true) {
                  return concat(
                    of(successAction),
                    of(ModelsActions.updateModelConversionInProgress({ percentage: undefined })).pipe(delay(50))
                  );
                }

                return of(successAction);
              })
            )
          ),
          catchError((error) => {
            return of(ModelsActions.addModelVersionError(error));
          })
        );
      })
    )
  );

  updateModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.updateModels),
      concatMap((_action) => {
        return this.modelsService.updateModels(_action.update3DModelsRequest).pipe(
          map((isSuccess) => {
            if (isSuccess) {
              return ModelsActions.updateModelsSuccess({ update3DModelsRequest: _action.update3DModelsRequest });
            }
            return ModelsActions.updateModelsError({ error: 'Update models request returned false' });
          }),
          catchError((error) => {
            return of(ModelsActions.updateModelsError({ error }));
          })
        );
      })
    )
  );

  updateModelVersionField$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.updateModelVersionField),
      concatMap((_action) => {
        return this.modelsService.updateModelVersionField(_action.request).pipe(
          map((isSuccess) => {
            if (isSuccess) {
              return ModelsActions.updateModelFieldSuccess({
                request: _action.request,
              });
            }
            return ModelsActions.updateModelFieldError({
              error: 'Update model active version request returned false',
            });
          }),
          catchError((error) => {
            return of(ModelsActions.updateModelFieldError({ error }));
          })
        );
      })
    )
  );

  /**
   * On any model conversion failure, reload models from the server to get
   * the authoritative state. For versioned models the backend reverts the
   * failed version; for new models the backend never persisted it.
   */
  reloadModelsOnConversionFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.handleModelConversionFailure),
      map(() =>
        ModelsActions.loadModels({
          estimateId: this.estimatesApi.selectedEstimateId(),
          includeFileDownloadURL: false,
          checkNewVersionAvailability: false,
        })
      )
    )
  );
}
