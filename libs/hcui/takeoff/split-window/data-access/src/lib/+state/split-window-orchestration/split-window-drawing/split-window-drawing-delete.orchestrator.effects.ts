import { Injectable } from '@angular/core';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable()
export class SplitWindowDrawingDeleteOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  annotationGroupDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationEvents.annotationGroupDeleted),
      map(() => {
        return SplitWindowActions.deleteTakeoffCompleted();
      })
    )
  );

  broadcastDeleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastDeleteTakeoffSuccess),
      map((action) => {
        return AnnotationCommands.syncDeletedAnnotationGroups(action.annotationGroupIdList);
      }),
      tap(() => {
        this.toastService.success(
          this.translocoService.translate('takeoffSplitWindowDataAccess.deleteTakeoff.successDelete')
        );
      })
    )
  );

  broadcastEditTypicalSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastEditTypicalSuccess),
      map((action) => {
        return AnnotationCommands.syncDeletedTypicalAnnotationGroups(action.annotationGroupIdList);
      })
    )
  );

  broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess),
      map((action) => {
        return AnnotationCommands.syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess(action.deletedLineItemIdsWithLinkedAnnotations);
      })
    )
  );
}
