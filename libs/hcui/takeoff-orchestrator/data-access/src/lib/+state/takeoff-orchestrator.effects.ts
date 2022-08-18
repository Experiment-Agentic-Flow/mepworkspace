import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  mergeMapHubToAction,
  SIGNALR_HUB_UNSTARTED,
  SIGNALR_DISCONNECTED,
  startSignalRHub,
  createReconnectEffect,
} from 'ngrx-signalr-core';
import { merge, of } from 'rxjs';
import { map } from 'rxjs/operators';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';

export const ngrxSignalr = {
  mergeMapHubToAction,
  startSignalRHub,
  createReconnectEffect,
};

@Injectable()
export class TakeoffOrchestratorEffects {
  constructor(
    private actionsHub$: Actions<HubAction>,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  listenToTakeoffEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(SIGNALR_HUB_UNSTARTED),
      ngrxSignalr.mergeMapHubToAction(({ hub }) => {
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
                  this.translocoService.translate('estimateTakeoff.insertItem.automaticFittingsSuccess', {
                    itemDescription,
                    numberOfFittings,
                  })
                );
              } else {
                this.toastService.success(
                  this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
                );
              }
              return TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation: takeoffResultInformation });
            })
          );
        const onTakeoffError$ = hub
          .on<{ descriptionNotUniqueError?: boolean; isAssembly: boolean; isAutomaticFitting: boolean }>(
            'CreateLineItemsAnnotationError'
          )
          .pipe(
            map((takeoffErrorInformation) => {
              this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
              return TakeoffOrchestratorActions.takeoffError({ takeoffErrorInformation: takeoffErrorInformation });
            })
          );
        return merge(onTakeoffCreated$, onTakeoffError$, of(ngrxSignalr.startSignalRHub(hub)));
      })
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
