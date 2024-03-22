import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { map } from 'rxjs/operators';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';

@Injectable()
export class SplitWindowAuditTrailOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
  ) {}

  broadcastCloneAndUnlinkAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.cloneAndUnlinkAnnotationsSuccess),
      map(() => this.broadcastService.publish(AnnotationActions.broadcastCloneAndUnlinkAnnotationSuccess())
      )
    ),
    { dispatch: false }
  );
}
