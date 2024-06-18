import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';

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
        ofType(AnnotationActions.cloneAndUnlinkAnnotationsSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => this.broadcastService.publish(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()))
      ),
    { dispatch: false }
  );
}
