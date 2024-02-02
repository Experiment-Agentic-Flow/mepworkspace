import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { filter, map, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitWindowUpdateOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {}

  updateLineItemByChangingAnnotationGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess,
          GraphicalTakeoffActions.updateAnnotationGroupSuccess
        ),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess()
          );
        })
      ),
    { dispatch: false }
  );

  updateLineItemByChangingAnnotationGroupFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.estimateTakeoffError, GraphicalTakeoffActions.updateAnnotationGroupFailure),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure()
          );
        })
      ),
    { dispatch: false }
  );
}
