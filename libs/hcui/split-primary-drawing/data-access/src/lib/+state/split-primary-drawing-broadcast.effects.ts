import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastActions from './split-primary-drawing-broadcast.actions';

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
        tap(() =>
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCombinePrimaryDrawing())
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
            SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation({
              linkItem: action.payload.linkItem,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastLinkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed),
        tap(() => {
          this.toastService.error(this.translocoService.translate('splitPrimaryDrawingDataAccess.linkAnnotation.failedLink'));
        })
      ),
    { dispatch: false }
  );
}
