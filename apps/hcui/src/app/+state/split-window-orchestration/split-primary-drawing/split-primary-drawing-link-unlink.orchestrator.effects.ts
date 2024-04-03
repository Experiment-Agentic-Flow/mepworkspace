import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

@Injectable()
export class SplitPrimaryDrawingLinkUnlinkOrchestratorEffects {
  constructor(private actions$: Actions) {}

  //the broadcasted action from annotations will be intercepted in primary drawing and mapped with linkLineItemAnnotationCompleted from SplitPrimaryDrawingActions
  broadcastLinkAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationBroadcastActions.broadcastLinkAnnotationSuccess),
      map(() => {
        return SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted();
      })
    )
  );
}
