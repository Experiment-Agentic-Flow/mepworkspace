import { Injectable } from '@angular/core';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';

@Injectable()
export class SplitWindowAuditTrailOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  broadcastRefreshAudiTrailGrid$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationEvents.annotationClonedAndUnlinked, TakeoffOrchestratorAction.updateScaleCompleted),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => this.broadcastService.publish(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()))
      ),
    { dispatch: false }
  );
}
