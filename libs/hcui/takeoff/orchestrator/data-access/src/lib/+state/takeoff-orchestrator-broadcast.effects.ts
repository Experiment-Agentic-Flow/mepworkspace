import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as TakeoffOrchestratorBroadcastActions from './takeoff-orchestrator-broadcast.actions';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable()
export class TakeoffOrchestratorBroadcastEffects {
  constructor(
    private actions$: Actions<TakeoffOrchestratorBroadcastActions.TakeoffOrchestratorBroadcastActionsUnion>,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private broadcastService: BroadcastService,
    private licenseFacade: LicenseFacade,
  ) {}

  deleteTakeoffFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
      withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
      map(([action, isPrimaryDrawingDetachable]) => {
        if (isPrimaryDrawingDetachable) {
          this.broadcastService.publish(
            TakeoffOrchestratorBroadcastActions.broadcastDeleteTakeoffFailed(
              action.deleteErrorInformation.annotationGroupId
            )
          );
        }
        this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.deleteItem.failureDelete'));
        return SharedGraphicalActions.restoreAnnotationGroupInCanvas({
          groupId: action.deleteErrorInformation.annotationGroupId,
        });
      })
    )
  );

  broadcastDeleteTakeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorBroadcastActions.broadcastDeleteTakeoffFailed),
        map((action) => {
          this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.deleteItem.failureDelete'));
          return SharedGraphicalActions.restoreAnnotationGroupInCanvas({
            groupId: action.deletedAnnotationGroupId,
          });
        })
      ),
    { dispatch: false }
  );
}
