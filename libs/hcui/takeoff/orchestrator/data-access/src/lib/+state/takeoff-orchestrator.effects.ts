import { Injectable, inject } from '@angular/core';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands, DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffCommands } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import {
  HubAction,
  signalrConnected,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { BehaviorSubject, EMPTY, merge, Observable, of } from 'rxjs';
import { catchError, filter, first, map, mergeMap, switchMap, tap } from 'rxjs/operators';
import { TakeoffOrchestratorAction } from '../..';
import { TakeoffOrchestratorService } from '../services/takeoff-orchestrator.service';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class TakeoffOrchestratorEffects {
  private readonly actions$ = inject<Actions<TakeoffOrchestratorActions.TakeoffOrchestratorActions>>(Actions as any);
  private readonly actionsHub$ = inject<Actions<HubAction>>(Actions as any);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  private readonly takeoffOrchestratorService = inject(TakeoffOrchestratorService);
  private readonly automaticFittingsFacade = inject(AutomaticFittingsFacade);
  private readonly takeoffOrchestratorApi = inject(TakeoffOrchestratorApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly takeoffSagaHub = inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE) as { url: string; hubName: string };
  private readonly store = inject(Store) as Store<TakeoffOrchestratorPartialState>;
  private readonly notifyService = inject(EstimateItemUpdateNotificationsService);

  private readonly hubConnectedSubject = new BehaviorSubject<boolean>(false);
  private readonly hubConnected$: Observable<boolean> = this.hubConnectedSubject.asObservable();

  private readonly linkLineItemAnnotation_annotationGroupsToSave: Map<string, AnnotationGroup[]> = new Map<
    string,
    AnnotationGroup[]
  >();

  /**
   * Transform CrudOperation from server's 'Save' | 'Delete' value to client's CrudOperation enum
   * @throws {Error} If serverValue is not a recognized operation
   */
  private transformCrudOperation(serverValue: 'Save' | 'Delete'): CrudOperation {
    switch (serverValue) {
      case 'Save':
        return CrudOperation.save;
      case 'Delete':
        return CrudOperation.delete;
      default:
        throw new Error(`Unknown CrudOperation from server: ${serverValue}`);
    }
  }

  trackHubConnection$ = createEffect(
    () =>
      this.actionsHub$.pipe(
        ofType(signalrConnected, signalrDisconnected),
        filter((action) => action.hubName === this.takeoffSagaHub.hubName),
        tap((action) => this.hubConnectedSubject.next(action.type === signalrConnected.type))
      ),
    { dispatch: false }
  );

  listenToTakeoffEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.takeoffSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onTakeoffCreated$ = hub
          .on<{
            estimateLineItems: EstimateLineItem[];
            annotationGroups: TakeoffAnnotationGroup[];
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

              if (this.linkLineItemAnnotation_annotationGroupsToSave.has(linkResultInformation.measurementId)) {
                const annotationGroupsToSave = this.linkLineItemAnnotation_annotationGroupsToSave.get(
                  linkResultInformation.measurementId
                );

                this.linkLineItemAnnotation_annotationGroupsToSave.delete(linkResultInformation.measurementId);

                // save annotation group to state
                this.store.dispatch(
                  TakeoffOrchestratorAction.syncSavedAnnotationGroups({ annotationGroups: annotationGroupsToSave })
                );
              } else {
                this.store.dispatch(
                  TakeoffOrchestratorAction.syncLinkedAnnotationGroup({
                    estimateLineItemId: linkResultInformation.estimateLineItemId,
                    measurementId: linkResultInformation.measurementId,
                    itemDescription: linkResultInformation.itemDescription,
                  })
                );
              }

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
          .on<{ errorMessage: string; annotationGroupIds: string[] }>('DeleteTakeoffError')
          .pipe(
            map((deleteErrorInformation) => {
              return TakeoffOrchestratorActions.deleteTakeoffFailed({
                deleteErrorInformation: {
                  errorMessage: deleteErrorInformation.errorMessage,
                  annotationGroupIds: deleteErrorInformation.annotationGroupIds,
                },
              });
            })
          );

        const onUpdateTakeoffSuccess$ = hub
          .on<{
            success: boolean;
            annotationGroups: {
              annotationGroup: AnnotationGroup;
              crudOperation: 'Save' | 'Delete';
            }[];
            estimateLineItemIds: string[];
          }>('UpdateTakeoffCompleted')
          .pipe(
            tap(() => {
              this.notifyService.notifyEstimateItemUpdate();
            }),
            mergeMap((updateResultInformation) => {
              this.toastService.success(this.translocoService.translate('estimateTakeoffFeature.update.successUpdate'));

              const annotationGroupSaveObjects =
                updateResultInformation.annotationGroups?.map(
                  (group) =>
                    ({
                      ...group,
                      crudOperation: this.transformCrudOperation(group.crudOperation),
                    }) as AnnotationGroupSaveObject
                ) || [];

              return of(
                TakeoffOrchestratorEvents.updateTakeoffSuccess({
                  annotationGroupSaveObjects,
                  estimateLineItemIds: updateResultInformation.estimateLineItemIds,
                }),
                AnnotationCommands.syncSaveAnnotationGroupsSuccess(annotationGroupSaveObjects)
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
                    annotationGroupIds: action.deleteItems.annotationGroupIdList,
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
          groupId: action.deleteErrorInformation.annotationGroupIds[0],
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

  linkLineItemAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.linkLineItemAnnotation),
      switchMap((action) => {
        if (action.linkItem.annotationGroupsToSave) {
          // keep annotation group to save
          this.linkLineItemAnnotation_annotationGroupsToSave.set(
            action.linkItem.measurementId,
            action.linkItem.annotationGroupsToSave
          );
        }

        return this.takeoffOrchestratorService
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
          );
      })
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
      tap(() => {
        this.store.dispatch(TakeoffOrchestratorEvents.updateTakeoffInProgress());
      }),
      mergeMap((action) =>
        this.takeoffOrchestratorService
          .updateTakeoff(action.updateTakeoffInformation, this.takeoffOrchestratorApi.transactionIdSignal())
          .pipe(
            switchMap(() => {
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                TakeoffOrchestratorEvents.updateTakeoffFailed({
                  updateTakeoffErrorInformation: { errorMessage: error.message },
                })
              );
            })
          )
      )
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

  updateTakeoffByScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsEvents.externalScaleChangeRequested),
      tap((action) => {
        this.store.dispatch(TakeoffOrchestratorEvents.scaleChangeInProgress(action));
      }),
      switchMap((action) =>
        this.hubConnected$.pipe(
          filter((isConnected) => isConnected),
          first(),
          switchMap(() =>
            this.takeoffOrchestratorService
              .updateTakeoffByScaleChange(
                {
                  estimateId: action.drawing.estimateId,
                  newScale: action.newScale,
                  drawingId: action.drawing.id,
                  scaleMultiplierRatio: action.scaleMultiplierRatio,
                },
                this.takeoffOrchestratorApi.transactionIdSignal()
              )
              .pipe(
                switchMap(() => {
                  return EMPTY;
                }),
                catchError((error) => {
                  return of(
                    TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
                      errorMessage: error,
                      drawingId: action.drawing.id,
                    })
                  );
                })
              )
          )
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
      tap(() => {
        this.notifyService.notifyEstimateItemUpdate();
      }),
      mergeMap((action) => {
        return [
          AnnotationCommands.reloadAnnotationGroups(),
          DrawingCommands.syncScaleChange({
            drawingId: action.updateInformation.drawingId,
            newScale: action.updateInformation.newScale,
          }),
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
      mergeMap((action) => {
        return [
          DrawingCommands.revertScaleChange({ drawingId: action.drawingId }),
          TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed({ drawingId: action.drawingId }),
        ];
      })
    )
  );

  syncSavedAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorAction.syncSavedAnnotationGroups),
      map((action) => {
        return AnnotationCommands.syncSavedAnnotationGroups(action.annotationGroups);
      })
    )
  );

  syncLinkedAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorAction.syncLinkedAnnotationGroup),
      map((action) => {
        return AnnotationCommands.syncLinkedAnnotationGroup(
          action.estimateLineItemId,
          action.measurementId,
          action.itemDescription
        );
      })
    )
  );
}
