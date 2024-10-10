import { Injectable } from '@angular/core';
import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  COMMAND,
  CanvasCommand,
  MiscFabricGroupType,
  TOOL_CATEGORY,
  TOOL_ID,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { CanvasManager } from '../canvas-manager';
import { TOOLS } from '../config/constants';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';

@Injectable()
export class SharedGraphicalTakeoffFrameworkEffects {
  constructor(
    private actions$: Actions,
    private annotationSelectionManager: AnnotationSelectionManager,
    private canvasManager: CanvasManager,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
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

  drawSearchResults$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.drawSearchResults),
        map(({ resultsToDraw }) => {
          this.canvasManager.drawSearchResults(resultsToDraw);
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

  activateAutoCountTool$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.activateAutoCountTool),
        tap(({ secondarySearchArea }) => {
          const tool = this.getPatternTool(TOOL_ID.autoCountSearch, secondarySearchArea);
          this.canvasManager.changeTool(tool);
        })
      ),
    { dispatch: false }
  );

  private getPatternTool(sourceId: string, secondarySearchArea?: SecondarySearchArea): CanvasCommand {
    return {
      id: sourceId,
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      tool: {
        name: TOOLS.patternSearch,
        source: sourceId,
        secondarySearchArea,
      },
    };
  }

  activateAutoCountMissedSymbolsTool$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.activateAutoCountMissedSymbolsTool),
        tap(() => {
          const tool = this.getMissedSymbolsTool();
          this.canvasManager.changeTool(tool);
        })
      ),
    { dispatch: false }
  );

  private getMissedSymbolsTool(): CanvasCommand {
    return {
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      tool: {
        name: MiscFabricGroupType.autocountMissedSymbol,
      },
    };
  }

  getExistingCounts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedGraphicalTakeoffActions.getExistingCounts),
      map(({ countableAnnotations }) => {
        const counts = this.canvasManager.getExistingCounts(countableAnnotations);

        return SharedGraphicalTakeoffActions.getExistingCountsResults({ counts });
      })
    )
  );

  cancelRun$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.cancelRun),
        tap(({ isExternal }) => {
          this.canvasManager.cancelRun(isExternal);
        })
      ),
    { dispatch: false }
  );

  resetActiveTool$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.resetActiveTool),
        tap(() => {
          if (this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager()) {
            this.canvasManager.resetActiveTool();
          }
        })
      ),
    { dispatch: false }
  );
}
