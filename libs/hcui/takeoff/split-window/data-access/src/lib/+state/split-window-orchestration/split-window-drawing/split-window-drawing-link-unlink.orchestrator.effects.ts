import { Injectable } from '@angular/core';
import * as AnnotationCommands from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as SplitWindowDrawingActions from '../../split-window-drawing.actions';

@Injectable()
export class SplitWindowDrawingLinkUnlinkOrchestratorEffects {
  constructor(private actions$: Actions) {}

  //the broadcasted action from annotations will be intercepted in window drawing and mapped with linkLineItemAnnotationCompleted from SplitPrimaryDrawingActions
  broadcastLinkAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.broadcastLinkAnnotationSuccess),
      map(() => {
        return SplitWindowDrawingActions.linkLineItemAnnotationCompleted();
      })
    )
  );
}
