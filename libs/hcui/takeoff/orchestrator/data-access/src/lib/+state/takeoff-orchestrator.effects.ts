import { Inject, Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, TakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  switchMapHubToAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
} from 'ngrx-signalr-core';
import { EMPTY, merge, of } from 'rxjs';
import { catchError, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { TakeoffOrchestratorService } from '../services/takeoff-orchestrator.service';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';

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
    private annotationsFacade: AnnotationsFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    @Inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE) private takeoffSagaHub
  ) {}

  listenToTakeoffEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.takeoffSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onTakeoffCreated$ = hub
          .on<{ estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup }>(
            'CreateLineItemsAnnotationCompleted'
          )
          .pipe(
            map((takeoffResultInformation) => {
              const lineItems = takeoffResultInformation.estimateLineItems;
              //check if the takeoff had AF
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
              } else {
                this.toastService.success(
                  this.translocoService.translate('estimateTakeoffFeature.insertItem.successInsert', {
                    itemDescription,
                  })
                );
              }
              return TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation: takeoffResultInformation });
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
          .on<{ success: boolean; estimateLineItemId: string; annotationGroupId: string; itemDescription: string }>(
            'LinkLineItemAnnotationCompleted'
          )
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
          .on<{ success: boolean; annotationGroupId: string }>('DeleteTakeoffCompleted')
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
          .on<{ errorMessage: string; annotationGroupId: string }>('DeleteTakeoffError')
          .pipe(
            map((deleteErrorInformation) => {
              return TakeoffOrchestratorActions.deleteTakeoffFailed({
                deleteErrorInformation: {
                  errorMessage: deleteErrorInformation.errorMessage,
                  annotationGroupId: deleteErrorInformation.annotationGroupId,
                },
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
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  //the response from createLineItemsAnnotations is done using SignalR, so no action is dispatched as part of this effect
  //the SignalR flow for createLineItemsAnnotations response is implemented in takeoff-orchestrator data-access library
  createLineItemsAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.createLineItemsAnnotations),
      switchMap((action) =>
        this.takeoffOrchestratorService.createLineItemsAnotations(action.lineItems, action.annotationGroup).pipe(
          switchMap(() => {
            if(action.inLinkingMode){
              return of(AnnotationsActions.linkAnnotationSuccess(
                action.annotationGroup.estimateLineItemId,
                action.annotationGroup.id,
                action.annotationGroup.description
              ));
            }
            else{
              return EMPTY;
             }
            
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
        this.takeoffOrchestratorService.unlinkLineItemAnnotation(action.unlinkItem).pipe(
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
      withLatestFrom(this.annotationsFacade.annotationGroups$),
      map(([action, annotationGroups]) => {
        let estimateLineItemIdsToDelete = [action.deleteItem.estimateLineItemId];
        const annotationGroupId = action.deleteItem.annotationGroupId;
        if (annotationGroupId != null) {
          const annotationGroup = annotationGroups?.find((annotationGroup) => {
            return annotationGroup.id === annotationGroupId;
          }) as AnnotationGroup<TakeoffAnnotation>;

          //get all the takeoff ids from an annotation (that represents the fittings or the line item id)
          const takeoffIds = new Set(annotationGroup?.annotations?.map((annotation) => annotation.takeoffId));
          //get the line item id from the action and the fittings ids from the annotation group
          estimateLineItemIdsToDelete = [...new Set([action.deleteItem.estimateLineItemId, ...takeoffIds])];
        }
        return TakeoffOrchestratorActions.deleteTakeoff({
          deleteItem: {
            estimateLineItemIdList: estimateLineItemIdsToDelete,
            annotationGroupId: annotationGroupId,
            estimateId: action.deleteItem.estimateId,
          },
        });
      })
    )
  );

  deleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteTakeoff),
      switchMap((action) =>
        this.takeoffOrchestratorService.deleteTakeoff(action.deleteItem).pipe(
          switchMap(() => {
            return EMPTY;
          }),
          catchError((error) => {
            return of(
              TakeoffOrchestratorActions.deleteTakeoffFailed({
                deleteErrorInformation: { errorMessage: error, annotationGroupId: action.deleteItem.annotationGroupId },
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
        return SharedGraphicalActions.restoreAnnotationGroupInCanvas({
          groupId: action.deleteErrorInformation.annotationGroupId,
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
        this.takeoffOrchestratorService.linkLineItemAnnotation(action.linkItem).pipe(
          switchMap(() => {
            return EMPTY;
          }),
          catchError((error) => {
            return of(
              TakeoffOrchestratorActions.linkLineItemAnnotationFailed({ linkErrorInformation: { errorMessage: error } })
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

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName === this.takeoffSagaHub.hubName),
      map(() => {
        return TakeoffOrchestratorActions.takeoffOrchestratorDisconnected();
      })
    )
  );
}
