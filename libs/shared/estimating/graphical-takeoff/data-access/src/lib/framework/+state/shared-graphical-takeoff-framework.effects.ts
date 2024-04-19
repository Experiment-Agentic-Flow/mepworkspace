import { Injectable } from '@angular/core';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND, CanvasCommand, TOOL_CATEGORY, TOOL_ID, TOOL_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { CanvasManager } from '../canvas-manager';
import { TOOLS } from '../config/constants';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import { ActiveCanvasService } from './active.canvas.service';

@Injectable()
export class SharedGraphicalTakeoffFrameworkEffects {
  constructor(
    private activeCanvasService: ActiveCanvasService,
    private actions$: Actions,
    private annotationSelectionManager: AnnotationSelectionManager,
    private canvasManager: CanvasManager
  ) {}

  selectAnnotationsByTakeoffIds$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds),
        map(({ takeoffIds, isExternal }) => {
          this.annotationSelectionManager.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);
        })
      ),
    { dispatch: false }
  );

  selectAnnotationsByGroupIds$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds),
        map(({ groupIds, isExternal }) => {
          this.annotationSelectionManager.selectAnnotationsByGroupIds(groupIds, isExternal);
        })
      ),
    { dispatch: false }
  );

  activateAutoRenameDrawingTool$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.activateAutoRenameDrawingTool),
        tap(() => {
          const tool = this.getPatternTool(TOOL_ID.autoRenameDrawing);
          this.canvasManager.changeTool(tool);
        })
      ),
    { dispatch: false }
  );

  private getPatternTool(sourceId: string): CanvasCommand {
    return {
      id: sourceId,
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      tool: {
        name: TOOLS.patternSearch,
        source: sourceId,
      },
    };
  }

  resetActiveTool$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.resetActiveTool),
        tap(() => {
          if (this.activeCanvasService.isInitializedCanvasManager) {
            this.canvasManager.resetActiveTool();
          }
        })
      ),
    { dispatch: false }
  );
}
