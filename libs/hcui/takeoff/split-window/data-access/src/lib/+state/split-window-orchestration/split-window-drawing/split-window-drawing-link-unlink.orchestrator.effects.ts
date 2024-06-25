import { Injectable } from '@angular/core';
import * as SplitWindowDrawingActions from '../../split-window-drawing.actions';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

@Injectable()
export class SplitWindowDrawingLinkUnlinkOrchestratorEffects {
  constructor(private actions$: Actions) {}

  //the broadcasted action from annotations will be intercepted in window drawing and mapped with linkLineItemAnnotationCompleted from SplitPrimaryDrawingActions
  broadcastLinkAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationBroadcastActions.broadcastLinkAnnotationSuccess),
      map(() => {
        return SplitWindowDrawingActions.linkLineItemAnnotationCompleted();
      })
    )
  );
}
