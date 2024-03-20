import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { map } from 'rxjs/operators';

@Injectable()
export class SplitWindowAuditTrailOrchestratorEffects {
  constructor(
    private actions$: Actions,
  ) {}

  refreshAuditTrailGrid$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastRefreshAuditTrailGrid),
      map(() => EstimateTakeoffActions.refreshAuditTrailGrid()))
    );
}
