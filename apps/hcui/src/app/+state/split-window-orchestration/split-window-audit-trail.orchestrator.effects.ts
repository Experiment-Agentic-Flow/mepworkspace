import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';

@Injectable()
export class SplitWindowAuditTrailOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,
  ) {}

  broadcastRefreshAudiTrailGrid$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.cloneAndUnlinkAnnotationsSuccess),
      withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
      filter(
        ([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached
      ),
      map(() => this.broadcastService.publish(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid())
      )
    ),
    { dispatch: false }
  );
}
