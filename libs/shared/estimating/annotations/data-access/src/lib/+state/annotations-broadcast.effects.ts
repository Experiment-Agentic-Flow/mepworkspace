import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { filter, map, tap } from 'rxjs/operators';
import * as AnnotationActions from './annotations.actions';
import * as AnnotationBroadcastedActions from './annotations-broadcasted.actions';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';

@Injectable()
export class AnnotationsBroadcastEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private store: Store<any>,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private broadcastService: BroadcastService
  ) {}

  deleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.deleteTakeoffSuccess),
        tap((action) => {
          const bcAction = AnnotationBroadcastedActions.broadcastedDeleteTakeoffSuccess(
            action.deletedAnnotationGroupId
          );
          //const clonedBcAction = { ...bcAction };
          this.broadcastService.publish(bcAction);
        })
      ),
    { dispatch: false }
  );

  broadcastedDeleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationBroadcastedActions.broadcastedDeleteTakeoffSuccess),
        tap(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.deleteTakeoff.successDelete')
          );
        })
      ),
    { dispatch: false }
  );

  deleteTakeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.deleteTakeoffFailure),
        tap((action) => this.broadcastService.publish(action))
      ),
    { dispatch: false }
  );

  broadcastedDeleteTakeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationBroadcastedActions.broadcastedDeleteTakeoffFailure),
        tap(() => {
          this.toastService.error(
            this.translocoService.translate('sharedAnnotationsDataAccess.deleteTakeoff.failureDelete')
          );
        })
      ),
    { dispatch: false }
  );

  linkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.linkAnnotationSuccess),
        tap((action) => {
          const bcAction = AnnotationBroadcastedActions.broadcastedLinkAnnotationSuccess(
            action.estimateLineItemId,
            action.annotationGroupId,
            action.itemDescription
          );
          this.broadcastService.publish(bcAction);
        })
      ),
    { dispatch: false }
  );

  broadcastedLinkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationBroadcastedActions.broadcastedLinkAnnotationSuccess),
        tap(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.linkAnnotation.successLink')
          );
        })
      ),
    { dispatch: false }
  );
}
