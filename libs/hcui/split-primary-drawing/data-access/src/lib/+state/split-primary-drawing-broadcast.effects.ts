import { Injectable } from '@angular/core';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { filter, map, tap } from 'rxjs/operators';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcasted.actions';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Store } from '@ngrx/store';

@Injectable()
export class SplitPrimaryDrawingBroadcastEffects {
  constructor(private actions$: Actions, private broadcastService: BroadcastService, private store: Store<any>) {}

  combinePrimaryDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.combinePrimaryDrawing),
        tap((action) =>
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastedActions.broadcastedCombinePrimaryDrawing())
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
            SplitPrimaryDrawingBroadcastedActions.broadcastedShowSnackbarToLinkAnnotation({
              selectedLineItemId: action.payload.selectedLineItemId,
              itemDescription: action.payload.itemDescription,
              lineItemType: action.payload.lineItemType,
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
            SplitPrimaryDrawingBroadcastedActions.broadcastedLinkLineItemAnnotation({
              linkItem: action.payload.linkItem,
            })
          )
        )
      ),
    { dispatch: false }
  );
}
