import { Inject, Injectable } from '@angular/core';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffCommands } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Guid } from 'guid-typescript';
import {
  HubAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { EMPTY, merge, of } from 'rxjs';
import { catchError, filter, map, mergeMap, switchMap, tap } from 'rxjs/operators';
import { TakeoffOrchestratorService } from '../services/takeoff-orchestrator.service';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class TakeoffOrchestratorEffects {
  constructor(
    private actions$: Actions<TakeoffOrchestratorActions.TakeoffOrchestratorActions>,
    private actionsHub$: Actions<HubAction>,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private takeoffOrchestratorService: TakeoffOrchestratorService,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi,
    private authenticateApi: AuthenticateApi,
    @Inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE) private takeoffSagaHub
  ) {}

  listenToTakeoffEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.takeoffSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onTakeoffCreated$ = hub
          .on<{
            estimateLineItems: EstimateLineItem[];
            annotationGroups: AnnotationGroup[];
          }>('CreateLineItemsAnnotationCompleted')
          .pipe(
            map((takeoffInformation) => {
              return TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation });
            })
          );

        const onTakeoffError$ = hub
          .on<{ descriptionNotUniqueError?: boolean; errorMessage?: string }>('CreateLineItemsAnnotationError')
          .pipe(
            map((takeoffErrorInformation) => {
              return TakeoffOrchestratorActions.takeoffError({ takeoffErrorInformation: takeoffErrorInformation });
            })
          );

        const onUnlinkAnnotationSuccess$ = hub
          .on<{ success: boolean; estimateLineItemId: string }>('UnlinkLineItemAnnotationCompleted')
          .pipe(
            map((unlinkResultInformation) => {
              this.toastService.success(
                this.translocoService.translate('estimateTakeoffFeature.unlinkAnnotation.successUnlink')
              );
              return TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
                unlinkInformation: unlinkResultInformation,
              });
            })
          );

        const onUnlinkAnnotationError$ = hub.on<{ errorMessage?: string }>('UnlinkLineItemAnnotationError').pipe(
          map((unlinkErrorInformation) => {
            return TakeoffOrchestratorActions.unlinkAnnotationFailed({
              unlinkErrorInformation: unlinkErrorInformation,
            });
          })
        );

        const onLinkAnnotationSuccess$ = hub
          .on<{
            success: boolean;
            estimateLineItemId: string;
            measurementId: string;
            itemDescription: string;
          }>('LinkLineItemAnnotationCompleted')
          .pipe(
            map((linkResultInformation) => {
              this.toastService.success(
                this.translocoService.translate('estimateTakeoffFeature.linkAnnotation.successLink')
              );
              return TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({
                linkInformation: linkResultInformation,
              });
            })
          );

        const onLinkAnnotationFailed$ = hub.on<{ errorMessage?: string }>('LinkLineItemAnnotationError').pipe(
          map((linkErrorInformation) => {
            return TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
              linkErrorInformation: linkErrorInformation,
            });
          })
        );

        const onDeleteTakeoffSuccess$ = hub
          .on<{ success: boolean; annotationGroupIdList: string[] }>('DeleteTakeoffCompleted')
          .pipe(
            map((deleteResultInformation) => {
              this.toastService.success(
                this.translocoService.translate('estimateTakeoffFeature.deleteItem.successDeleteGeneric')
              );
              return TakeoffOrchestratorActions.deleteTakeoffSuccess({
                deleteInformation: deleteResultInformation,
              });
            })
          );

        const onDeleteTakeoffError$ = hub
          .on<{ errorMessage: string; annotationGroupIdList: string[] }>('DeleteTakeoffError')
          .pipe(
            map((deleteErrorInformation) => {
              return TakeoffOrchestratorActions.deleteTakeoffFailed({
                deleteErrorInformation: {
                  errorMessage: deleteErrorInformation.errorMessage,
                  annotationGroupIdList: deleteErrorInformation.annotationGroupIdList,
                },
              });
            })
          );

        const onUpdateTakeoffSuccess$ = hub
          .on<{
            success: boolean;
            annotationGroups: AnnotationGroup[];
            estimateLineItemIds: string[];
          }>('UpdateTakeoffCompleted')
          .pipe(
            mergeMap((updateResultInformation) => {
              this.toastService.success(this.translocoService.translate('estimateTakeoffFeature.update.successUpdate'));
              const annotationGroupSaveObjects = updateResultInformation.annotationGroups.map(
                (group) =>
                  ({
                    annotationGroup: group,
                    crudOperation: CrudOperation.save,
                  }) as AnnotationGroupSaveObject
              );

              return of(
                TakeoffOrchestratorEvents.updateTakeoffSuccess({
                  annotationGroupSaveObjects,
                  estimateLineItemIds: updateResultInformation.estimateLineItemIds,
                }),
                AnnotationCommands.updateAnnotationGroupsUpdateTakeoffSagaSuccess(annotationGroupSaveObjects)
              );
            })
          );

        const onUpdateTakeoffError$ = hub.on<{ errorMessage: string }>('UpdateTakeoffError').pipe(
          map((errorMessage) => {
            return TakeoffOrchestratorEvents.updateTakeoffFailed({ updateTakeoffErrorInformation: errorMessage });
          })
        );

        const onUpdateByScaleChangeSuccess$ = hub
          .on<{ success: boolean; drawingId: string; newScale: Scale }>('UpdateByScaleChangeCompleted')
          .pipe(
            map((updateInformation) => {
              return TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
                updateInformation: updateInformation,
              });
            })
          );

        const onUpdateByScaleChangeError$ = hub
          .on<{ errorMessage: string; newScaleName: string; drawingId: string }>('UpdateByScaleChangeError')
          .pipe(
            mergeMap((updateErrorInformation) => {
              this.toastService.error(
                this.translocoService.translate('drawings.editDrawingScale') + updateErrorInformation.newScaleName
              );
              return of(
                TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
                  errorMessage: updateErrorInformation.errorMessage,
                  drawingId: updateErrorInformation.drawingId,
                })
              );
            })
          );

        const onEditTypicalSuccess$ = hub
          .on<{
            success: boolean;
            typicalHeaderId: string;
            deletedAnnotationGroupIds: string[];
          }>('EditTypicalCompleted')
          .pipe(
            map((editTypicalInformation) => {
              return TakeoffOrchestratorActions.editTypicalSuccess({
                success: editTypicalInformation.success,
                typicalHeaderId: editTypicalInformation.typicalHeaderId,
                deletedAnnotationGroupIds: editTypicalInformation.deletedAnnotationGroupIds,
              });
            })
          );

        const onEditTypicalError$ = hub.on<{ errorMessage: string }>('EditTypicalError').pipe(
          map((editTypicalInformation) => {
            return TakeoffOrchestratorActions.editTypicalFailed({
              errorMessage: editTypicalInformation.errorMessage,
            });
          })
        );

        return merge(
          onTakeoffCreated$,
          onTakeoffError$,
          onUnlinkAnnotationSuccess$,
          onUnlinkAnnotationError$,
          onLinkAnnotationSuccess$,
          onLinkAnnotationFailed$,
          onDeleteTakeoffSuccess$,
          onDeleteTakeoffError$,
          onUpdateTakeoffSuccess$,
          onUpdateTakeoffError$,
          onUpdateByScaleChangeSuccess$,
          onUpdateByScaleChangeError$,
          onEditTypicalSuccess$,
          onEditTypicalError$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  takeoffCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.takeoffCreated),
      map((action) => {
        const lineItems = action.takeoffInformation.estimateLineItems;
        const mainLineItem = lineItems[0];
        const hasAutomaticFittings =
          lineItems.length > 1 &&
          mainLineItem.annotationGroupId != null &&
          mainLineItem.annotationId == null &&
          mainLineItem.isAutomaticFitting != true;

        const itemDescription = lineItems[0].itemDescription;

        if (hasAutomaticFittings) {
          const numberOfFittings = lineItems.length - 1;
          this.toastService.success(
            this.translocoService.translate('estimateTakeoffFeature.insertItem.automaticFittingsSuccess', {
              itemDescription,
              numberOfFittings,
            })
          );
          this.automaticFittingsFacade.clearSolutionsFromState();

          return TakeoffOrchestratorActions.takeoffThroughSagaWithAutomaticFittingsSuccess({
            itemDescription,
            numberOfFittings: numberOfFittings,
          });
        } else {
          this.toastService.success(
            this.translocoService.translate('estimateTakeoffFeature.insertItem.successInsert', {
              itemDescription,
            })
          );

          return TakeoffOrchestratorActions.takeoffThroughSagaSuccess({ itemDescription });
        }
      })
    )
  );

  createComponentLineItemsAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.createComponentLineItemsAnnotations),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .createComponentLineItemsAnnotations(
            action.lineItems,
            action.annotationGroups,
            this.takeoffOrchestratorApi.transactionIdSignal()
          )
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                TakeoffOrchestratorActions.takeoffError({
                  takeoffErrorInformation: { descriptionNotUniqueError: false, errorMessage: error },
                })
              );
            })
          )
      )
    )
  );

  createAssemblyLineItemAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.createAssemblyLineItemAnnotations),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .createAssemblyLineItemAnnotations(
            action.lineItem,
            action.annotationGroups,
            this.takeoffOrchestratorApi.transactionIdSignal()
          )
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                TakeoffOrchestratorActions.takeoffError({
                  takeoffErrorInformation: { descriptionNotUniqueError: false, errorMessage: error },
                })
              );
            })
          )
      )
    )
  );

  takeoffError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.takeoffError),
        tap(() => {
          this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));
        })
      ),
    { dispatch: false }
  );

  unlinkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.unlinkLineItemAnnotation),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .unlinkLineItemAnnotation(action.unlinkItem, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                TakeoffOrchestratorActions.unlinkAnnotationFailed({ unlinkErrorInformation: { errorMessage: error } })
              );
            })
          )
      )
    )
  );

  startDeleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.startDeleteTakeoff),
      map((action) => {
        return TakeoffOrchestratorActions.deleteTakeoff({
          deleteItems: {
            estimateLineItemIdList: action.deleteItems.estimateLineItemIdList,
            annotationGroupIdList: action.deleteItems.annotationGroupIdList,
            estimateId: action.deleteItems.estimateId,
          },
        });
      })
    )
  );

  deleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteTakeoff),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .deleteTakeoff(action.deleteItems, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                TakeoffOrchestratorActions.deleteTakeoffFailed({
                  deleteErrorInformation: {
                    errorMessage: error,
                    annotationGroupIdList: action.deleteItems.annotationGroupIdList,
                  },
                })
              );
            })
          )
      )
    )
  );

  deleteTakeoffFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
      map((action) => {
        this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.deleteItem.failureDelete'));
        return SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas({
          groupId: action.deleteErrorInformation.annotationGroupIdList[0],
        });
      })
    )
  );

  unlinkAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.unlinkAnnotationFailed),
        tap(() => {
          this.toastService.error(
            this.translocoService.translate('estimateTakeoffFeature.unlinkAnnotation.failedUnlink')
          );
        })
      ),
    { dispatch: false }
  );

  linkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.linkLineItemAnnotation),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .linkLineItemAnnotation(action.linkItem, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
                  linkErrorInformation: { errorMessage: error },
                })
              );
            })
          )
      )
    )
  );

  linkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.linkLineItemAnnotationFailed),
        tap(() => {
          this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.linkAnnotation.failedLink'));
        })
      ),
    { dispatch: false }
  );

  updateTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateTakeoff),
      map((action) => {
        switch (action.actionType) {
          case ActionType.addToRun:
            return TakeoffOrchestratorActions.addToRun({
              updateTakeoffInformation: action.updateTakeoffInformation,
            });
          case ActionType.addPoint:
            return TakeoffOrchestratorActions.addPoint({
              updateTakeoffInformation: action.updateTakeoffInformation,
            });
          case ActionType.modifyAnnotations:
          case ActionType.commitPendingAnnotations:
            return TakeoffOrchestratorActions.modifyAnnotations({
              updateTakeoffInformation: action.updateTakeoffInformation,
            });
          case ActionType.includeCount:
            return TakeoffOrchestratorActions.includeAnnotation({
              updateTakeoffInformation: action.updateTakeoffInformation,
            });
          case ActionType.excludeCount:
            return TakeoffOrchestratorActions.excludeAnnotation({
              updateTakeoffInformation: action.updateTakeoffInformation,
            });
          case ActionType.deleteAnnotations:
            return TakeoffOrchestratorActions.deleteAnnotations({
              updateTakeoffInformation: action.updateTakeoffInformation,
            });
          case ActionType.updateWorkspaceScale:
            return TakeoffOrchestratorActions.updateWorkspaceScale({
              updateTakeoffInformation: action.updateTakeoffInformation,
            });
        }
      })
    )
  );

  addToRun$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.addToRun),
      mergeMap((action) =>
        this.takeoffOrchestratorService
          .addToRun(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.addToRunFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  addToRunFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.addToRunFailed),
      switchMap((action) => {
        return of(
          TakeoffOrchestratorEvents.updateTakeoffFailed({
            updateTakeoffErrorInformation: { errorMessage: action.errorMessage },
          })
        );
      })
    )
  );

  addPoint$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.addPoint),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .addPoint(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.addPointFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  addPointFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.addPointFailed),
      switchMap((action) => {
        return of(
          TakeoffOrchestratorEvents.updateTakeoffFailed({
            updateTakeoffErrorInformation: { errorMessage: action.errorMessage },
          })
        );
      })
    )
  );

  deleteAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteAnnotations),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .deleteAnnotations(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.deleteAnnotationsFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  deleteAnnotationsFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteAnnotationsFailed),
      switchMap((action) => {
        return of(
          TakeoffOrchestratorEvents.updateTakeoffFailed({
            updateTakeoffErrorInformation: { errorMessage: action.errorMessage },
          })
        );
      })
    )
  );

  excludeAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.excludeAnnotation),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .excludeAnnotation(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.excludeAnnotationFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  excludeAnnotationFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.excludeAnnotationFailed),
      switchMap((action) => {
        return of(
          TakeoffOrchestratorEvents.updateTakeoffFailed({
            updateTakeoffErrorInformation: { errorMessage: action.errorMessage },
          })
        );
      })
    )
  );

  includeAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.includeAnnotation),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .includeAnnotation(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.includeAnnotationFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  includeAnnotationFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.includeAnnotationFailed),
      switchMap((action) => {
        return of(
          TakeoffOrchestratorEvents.updateTakeoffFailed({
            updateTakeoffErrorInformation: { errorMessage: action.errorMessage },
          })
        );
      })
    )
  );

  updateWorkspaceScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateWorkspaceScale),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .updateWorkspaceScale(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.updateWorkspaceScaleFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  updateWorkspaceScaleFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateWorkspaceScaleFailed),
      switchMap((action) => {
        return of(
          TakeoffOrchestratorEvents.updateTakeoffFailed({
            updateTakeoffErrorInformation: { errorMessage: action.errorMessage },
          })
        );
      })
    )
  );

  updateTakeoffByScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChange),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .updateTakeoffByScaleChange(action.updateByScaleChange, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
                  errorMessage: error,
                  drawingId: action.updateByScaleChange.drawingId,
                })
              );
            })
          )
      )
    )
  );

  editTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.editTypical),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .editTypical(action.editTypicalRequest, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.editTypicalFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  editTypicalFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.editTypicalFailed),
      switchMap((action) => {
        this.toastService.error(
          this.translocoService.translate('estimateTakeoffFeature.editTypical.failedEditTypical')
        );
        return of(TakeoffOrchestratorEvents.editTypicalFailed({ errorMessage: action.errorMessage }));
      })
    )
  );

  editTypicalSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.editTypicalSuccess),
      mergeMap((action) => {
        return [
          TakeoffOrchestratorEvents.editTypicalSuccess({
            typicalHeaderId: action.typicalHeaderId,
            deletedAnnotationGroupIds: action.deletedAnnotationGroupIds,
          }),
          AnnotationCommands.syncDeletedAnnotationGroups(action.deletedAnnotationGroupIds),
        ];
      })
    )
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName === this.takeoffSagaHub.hubName),
      map(() => {
        return TakeoffOrchestratorActions.takeoffOrchestratorDisconnected();
      })
    )
  );

  createTakeoffHubConnection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DrawingsEvents.drawingsPageInitialized),
        map((action) => {
          this.takeoffOrchestratorApi.createTakeoffHubConnection(
            action.estimateId,
            this.authenticateApi.userId(),
            Guid.create().toString()
          );
        })
      ),
    { dispatch: false }
  );

  disconnectTakeoffHub$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DrawingsEvents.drawingsPageDestroyed),
        map((action) => {
          this.takeoffOrchestratorApi.disconnectTakeoffHub(
            action.estimateId,
            this.authenticateApi.userId(),
            this.takeoffOrchestratorApi.transactionIdSignal()
          );
        })
      ),
    { dispatch: false }
  );

  updateTakeoffByScaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess),
      mergeMap((action) => {
        return [
          AnnotationCommands.reloadAnnotationGroups(),
          TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({
            drawingId: action.updateInformation.drawingId,
            newScale: action.updateInformation.newScale,
          }),
        ];
      })
    )
  );

  updateTakeoffByScaleChangeFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed),
      map((action) => {
        return TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed({ drawingId: action.drawingId });
      })
    )
  );

  modifyAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.modifyAnnotations),
      switchMap((action) =>
        this.takeoffOrchestratorService
          .modifyAnnotations(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(TakeoffOrchestratorActions.modifyAnnotationsFailed({ errorMessage: error }));
            })
          )
      )
    )
  );

  modifyAnnotationsFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.modifyAnnotationsFailed),
      switchMap((action) => {
        return of(
          TakeoffOrchestratorEvents.updateTakeoffFailed({
            updateTakeoffErrorInformation: { errorMessage: action.errorMessage },
          })
        );
      })
    )
  );

  updateTakeoffFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorEvents.updateTakeoffFailed),
      switchMap(() => {
        this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.update.failedUpdate'));
        return of(AnnotationCommands.reloadAnnotationGroups());
      })
    )
  );
}
