import { Injectable } from '@angular/core';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { filter, map, tap } from 'rxjs/operators';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcasted.actions';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable()
export class SplitPrimaryDrawingBroadcastEffects {
  constructor(private actions$: Actions, private broadcastService: BroadcastService, private store: Store<any>) {
    // this.broadcastService.onMessage$
    //   .pipe(
    //     takeUntilDestroyed(),
    //     filter(({ type }) => broadcastActions.includes(type))
    //   )
    //   .subscribe((action) => {
    //     const broadcastAction = {
    //       ...action,
    //     };
    //     switch (action.type) {
    //       case SplitPrimaryDrawingActions.combinePrimaryDrawing.type:
    //         broadcastAction.type = SplitPrimaryDrawingBroadcastedActions.broadcastedCombinePrimaryDrawing.type;
    //         this.store.dispatch(broadcastAction);
    //         break;
    //       case SplitPrimaryDrawingActions.showSnackbarToLinkAnnotation.type:
    //         broadcastAction.type = SplitPrimaryDrawingBroadcastedActions.broadcastedShowSnackbarToLinkAnnotation.type;
    //         this.store.dispatch(broadcastAction);
    //         break;
    //       case SplitPrimaryDrawingActions.linkLineItemAnnotation.type:
    //         broadcastAction.type = SplitPrimaryDrawingBroadcastedActions.broadcastedLinkLineItemAnnotation.type;
    //         this.store.dispatch(broadcastAction);
    //         break;
    //       default:
    //         console.log('Action type not handled:', action.type);
    //     }
    //   });
  }

  // onMessage$ = createEffect(() =>
  //   this.broadcastService.onMessage$.pipe(
  //     filter(({ type }) => broadcastActions.includes(type)),
  //     map((action) => ({
  //       ...action,
  //       type: `[Broadcasted ${action.type.replace(/\[/g, '')}`,
  //     }))
  //   )
  // );

  // broadcastActions$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(...broadcastActions),
  //       tap((action) => this.broadcastService.publish(action))
  //     ),
  //   { dispatch: false }
  // );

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
