import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { map } from 'rxjs/operators';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';

@Injectable()
export class SplitWindowAuditTrailOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
  ) {}

  broadcastRefreshAudiTrailGrid$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.cloneAndUnlinkAnnotationsSuccess),
      map(() => this.broadcastService.publish(EstimateTakeoffActions.refreshAuditTrailGrid())
      )
    ),
    { dispatch: false }
  );
}
