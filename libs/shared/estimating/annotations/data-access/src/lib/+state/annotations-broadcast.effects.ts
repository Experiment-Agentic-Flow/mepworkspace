import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as AnnotationBroadcastActions from './annotations-broadcast.actions';
import * as AnnotationActions from './annotations.actions';

@Injectable()
export class AnnotationsBroadcastEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private broadcastService: BroadcastService,
    private licenseFacade: LicenseFacade
  ) {}

  deleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.deleteTakeoffSuccess),
        withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
        filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(action.deletedAnnotationGroupId)
          );
        })
      ),
    { dispatch: false }
  );

  broadcastDeleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.deleteTakeoff.successDelete')
          );
        })
      ),
    { dispatch: false }
  );

  linkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.linkAnnotationSuccess),
        withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
        filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
        map(([action, _]) => {
          const bcAction = AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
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
        ofType(AnnotationBroadcastActions.broadcastLinkAnnotationSuccess),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.linkAnnotation.successLink')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastedUnlinkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.unlinkAnnotation.successUnlink')
          );
        })
      ),
    { dispatch: false }
  );
}
