import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, tap } from 'rxjs/operators';
import * as AnnotationActions from './annotations.actions';
import * as AnnotationBroadcastedActions from './annotations-broadcasted.actions';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';

@Injectable()
export class AnnotationsBroadcastEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private broadcastService: BroadcastService
  ) {}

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


  deleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.deleteTakeoffSuccess),
        tap((action) =>{
          const bcAction = AnnotationBroadcastedActions.broadcastedDeleteTakeoffSuccess(action.deletedAnnotationGroupId);  
          const clonedBcAction = { ...bcAction };        
          this.broadcastService.publish(clonedBcAction);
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
}

const broadcastActions: string[] = [
  AnnotationActions.deleteTakeoffSuccess.type,
  AnnotationActions.deleteTakeoffFailure.type,
  // add more action types here as needed
];
