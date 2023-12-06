import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';

@Injectable()
export class SplitPrimaryDrawingBroadcastEffects {
  constructor(private actions$: Actions, private broadcastService: BroadcastService) {}

  combinePrimaryDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.combinePrimaryDrawing),
        tap((action) =>
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastedActions.broadcastCombinePrimaryDrawing())
        )
      ),
    { dispatch: false }
  );

  showSnackbarToLinkAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.showSnackbarToLinkAnnotation),
        tap((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastedActions.broadcastShowSnackbarToLinkAnnotation({
              selectedLineItemId: action.payload.selectedLineItemId,
              itemDescription: action.payload.itemDescription,
              takeoffTool: action.payload.takeoffTool,
            })
          )
        )
      ),
    { dispatch: false }
  );

  linkLineItemAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.linkLineItemAnnotation),
        tap((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotation({
              linkItem: action.payload.linkItem,
            })
          )
        )
      ),
    { dispatch: false }
  );
}
