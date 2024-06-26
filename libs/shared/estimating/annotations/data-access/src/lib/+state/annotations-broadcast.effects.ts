import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {  map } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as AnnotationBroadcastActions from './annotations-broadcast.actions';
import * as AnnotationActions from './annotations.actions';
import * as AnnotationCommands from '@hcworkspace/shared/estimating/annotations/api';

@Injectable()
export class AnnotationsBroadcastEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
  ) {}


  broadcastDeleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationCommands.broadcastDeleteTakeoffSuccess),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.deleteTakeoff.successDelete')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastedLinkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationCommands.broadcastLinkAnnotationSuccess),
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
        ofType(AnnotationCommands.broadcastUnlinkAnnotationSuccess),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.unlinkAnnotation.successUnlink')
          );
        })
      ),
    { dispatch: false }
  );
}
