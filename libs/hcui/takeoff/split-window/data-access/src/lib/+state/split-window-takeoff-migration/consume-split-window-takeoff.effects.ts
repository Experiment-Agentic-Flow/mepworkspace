import { inject, Injectable } from '@angular/core';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, tap } from 'rxjs/operators';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../split-window-drawing-broadcast.actions';

@Injectable()
export class ConsumeSplitWindowTakeoffEffects {
  private readonly actions$ = inject(Actions);
  private readonly notifyService = inject(EstimateItemUpdateNotificationsService);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);

  scaleChangeInProgress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress),
      map((action) => {
        return DrawingCommands.scaleChangeInProgress({
          newScale: action.newScale,
          drawing: action.drawing,
          scaleMultiplier: action.scaleMultiplierRatio,
        });
      })
    )
  );

  scaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess),
      tap(() => {
        this.notifyService.notifyEstimateItemUpdate();
      }),
      mergeMap((action) => {
        return [
          AnnotationCommands.reloadAnnotationGroups(),
          DrawingCommands.syncScaleChange({
            drawingId: action.drawingId,
            newScale: action.newScale,
          }),
        ];
      })
    )
  );

  scaleChangeFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeFailed),
      mergeMap((action) => {
        return [
          DrawingCommands.revertScaleChange({
            drawingId: action.drawingId,
          }),
        ];
      })
    )
  );

  // No consumer effect needed for broadcastUpdateTakeoffInProgress:
  // no UI state changes (e.g., spinner) are required in the primary window
  // when the split-window tab begins an update.
  updateTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess),
      tap(() => {
        this.notifyService.notifyEstimateItemUpdate();
        this.toastService.success(
          this.translocoService.translate(
            'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess'
          )
        );
      }),
      mergeMap((action) => {
        return [AnnotationCommands.syncSaveAnnotationGroupsSuccess(action.payload)];
      })
    )
  );

  updateTakeoffFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffFailed),
      tap(() => {
        this.toastService.error(
          this.translocoService.translate(
            'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure'
          )
        );
      }),
      mergeMap(() => {
        return [AnnotationCommands.reloadAnnotationGroups()];
      })
    )
  );
}
