import { inject, Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map, tap } from 'rxjs';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowActions } from '../../split-window-drawing.actions';

@Injectable()
export class SplitWindowDrawingDeleteOrchestratorEffects {
  private readonly actions$ = inject(Actions);
  private readonly translocoService = inject(TranslocoService);
  private readonly toastService = inject(MepToastService);

  broadcastDeleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastDeleteTakeoffSuccess),
      tap(() => {
        this.toastService.success(
          this.translocoService.translate('takeoffSplitWindowDataAccess.deleteTakeoff.successDelete')
        );
      }),
      concatMap((action) => [
        AnnotationCommands.syncDeletedAnnotationGroups(action.annotationGroupIdList),
        SplitWindowActions.deleteTakeoffCompleted(),
      ])
    )
  );

  broadcastEditTypicalSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastEditTypicalSuccess),
      map((action) => AnnotationCommands.syncDeletedAnnotationGroups(action.annotationGroupIdList))
    )
  );
}
