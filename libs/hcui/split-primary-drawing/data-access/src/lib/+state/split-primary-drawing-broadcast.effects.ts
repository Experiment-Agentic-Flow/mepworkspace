import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable()
export class SplitPrimaryDrawingBroadcastEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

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

  linkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.linkLineItemAnnotationFailed),
        tap(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  broadcastLinkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed),
        tap(() => {
          this.toastService.error(this.translocoService.translate('linkAnnotation.failedLink'));
        })
      ),
    { dispatch: false }
  );
}
