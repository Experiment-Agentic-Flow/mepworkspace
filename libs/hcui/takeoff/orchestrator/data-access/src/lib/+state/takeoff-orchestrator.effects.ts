import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  switchMapHubToAction,
  SIGNALR_HUB_UNSTARTED,
  SIGNALR_DISCONNECTED,
  startSignalRHub,
  createReconnectEffect,
} from 'ngrx-signalr-core';
import { EMPTY, merge, of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorService } from '../services/takeoff-orchestrator.service';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createReconnectEffect,
};

@Injectable()
export class TakeoffOrchestratorEffects {
  constructor(
    private actions$: Actions<TakeoffOrchestratorActions.TakeoffOrchestratorActions>,
    private actionsHub$: Actions<HubAction>,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private takeoffOrchestratorService: TakeoffOrchestratorService
  ) { }

  listenToTakeoffEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(SIGNALR_HUB_UNSTARTED),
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
              } else {
                this.toastService.success(
                  this.translocoService.translate('estimateTakeoffFeature.insertItem.successInsert', { itemDescription })
                );
              }
              return TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation: takeoffResultInformation });
            })
          );

        const onTakeoffError$ = hub
          .on<{ descriptionNotUniqueError?: boolean; errorMessage?: string }>('CreateLineItemsAnnotationError')
          .pipe(
            map((takeoffErrorInformation) => {
              this.toastService.error(this.translocoService.translate('graphicalTakeoffFeature.takeoff.failedTakeoff'));
              return TakeoffOrchestratorActions.takeoffError({ takeoffErrorInformation: takeoffErrorInformation });
            })
          );

        const onUnlinkAnnotationSuccess$ = hub.on<boolean>('UnlinkAnnotationCompleted').pipe(
          map((unlinkResultInformation) => {
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.unlinkAnnotation.successUnlink')
            );
            return TakeoffOrchestratorActions.unlinkAnnotationSuccess({
              unlinkInformation: { success: unlinkResultInformation },
            });
          })
        );

        const onDeleteTakeoffSuccess$ = hub.on<boolean>('DeleteTakeoffCompleted').pipe(
          map((deleteResultInformation) => {
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.deleteItem.successDeleteGeneric')
            );
            return TakeoffOrchestratorActions.deleteTakeoffSuccess({
              deleteInformation: { success: deleteResultInformation },
            });
          })
        );

        return merge(
          onTakeoffCreated$,
          onTakeoffError$,
          onUnlinkAnnotationSuccess$,
          onDeleteTakeoffSuccess$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  //the response from saveTakeoff is done using SignalR, so no action is dispatched as part of this effect
  //the SignalR flow for saveTakeoff response is implemented in takeoff-orchestrator data-access library
  saveTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.saveTakeoff),
      switchMap((action) =>
        this.takeoffOrchestratorService.createLineItemsAnotations(action.lineItems, action.annotationGroup).pipe(
          switchMap(() => {
            return EMPTY;
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));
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

  unlinkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.unlinkAnnotation),
      switchMap((action) =>
        this.takeoffOrchestratorService.unlinkAnnotation(action.unlinkItem).pipe(
          switchMap(() => {
            return EMPTY;
          }),
          catchError(() => {
            return of(
              TakeoffOrchestratorActions.unlinkAnnotationFailed()
            );
          })
        )
      )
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
          catchError(() => {
            return of(
              TakeoffOrchestratorActions.deleteTakeoffFailed()
            );
          })
        )
      )
    )
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(SIGNALR_DISCONNECTED),
      map(() => {
        return TakeoffOrchestratorActions.takeoffOrchestratorDisconnected();
      })
    )
  );

  whenDisconnected$ = ngrxSignalr.createReconnectEffect(this.actionsHub$);
}
