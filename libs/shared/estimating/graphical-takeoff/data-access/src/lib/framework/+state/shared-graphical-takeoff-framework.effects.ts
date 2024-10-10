import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasCommand,
  COMMAND,
  MiscFabricGroupType,
  TOOL_CATEGORY,
  TOOL_ID,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { CanvasManager } from '../canvas-manager';
import { TOOLS } from '../config/constants';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { ActiveCanvasService } from './active.canvas.service';

@Injectable()
export class SharedGraphicalTakeoffFrameworkEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly activeCanvasService: ActiveCanvasService,
    private readonly annotationsApi: AnnotationsApi,
    private readonly annotationSelectionManager: AnnotationSelectionManager,
    private readonly canvasManager: CanvasManager,
    private readonly drawingsApi: DrawingsApi,
    private readonly featureFlagsApi: FeatureFlagsApi,
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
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

  copy$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.copy),
        map(() => {
          this.canvasManager.copy();
        })
      ),
    { dispatch: false }
  );

  paste$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.paste),
        map(() => {
          this.canvasManager.paste();
        })
      ),
    { dispatch: false }
  );

  undoInRun$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.undoInRun),
        tap(() => {
          this.canvasManager.undoInRun();
        })
      ),
    { dispatch: false }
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

  activateAddToRunTool$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.activateAddToRunTool),
        withLatestFrom(
          this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.TruEst_LC_BranchLengthTakeoff)),
          this.annotationsApi.selectedAnnotationGroups$,
          this.annotationsApi.currentAnnotation$
        ),
        tap(([_, canBranchLengthTakeoFF, selectedAnnotationGroups, annotationInProgress]) => {
          const isLinkToEstimatingStep = Boolean(this.activeCanvasService.nextTakeoff?.isLinkToEstimatingStep);

          if (selectedAnnotationGroups.length === 1 && !annotationInProgress && !isLinkToEstimatingStep) {
            const group = selectedAnnotationGroups[0];
            const annotation = group.annotations[0];
            const supportAddToRun = AnnotationObjectInfo.supportAddToRun(annotation);

            if (supportAddToRun) {
              const tool = this.getAdditionTool(
                canBranchLengthTakeoFF,
                annotation.id,
                annotation.type,
                annotation.groupId,
                annotation.groupType
              );

              if (tool) {
                this.canvasManager.changeTool(tool);
              }
            }
          }
        })
      ),
    { dispatch: false }
  );

  uncountAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.uncountAnnotation),
        tap((_) => {
          UncountUtils.isUncountedIsActive = true;
        })
      ),
    { dispatch: false }
  );

  disconnect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.disconnect),
        tap((_) => {
          DisconnectUtils.isDisconnectIsActive = true;
        })
      ),
    { dispatch: false }
  );

  togglePolarOverride$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.togglePolarOverride),
        tap((_) => {
          PolarUtils.override = true;
        })
      ),
    { dispatch: false }
  );

  toggleAddersAndElevations$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.toggleAddersAndElevations),
        withLatestFrom(this.drawingsApi.activeDrawingScale$),
        tap(([_, activeDrawingScale]) => {
          const activeTool = this.activeCanvasService.activeTool;
          const isIsometric = activeDrawingScale?.scaleType === ScaleType.NoScale;

          if (activeTool?.name === AnnotationGroupType.lengthTakeoff && !isIsometric) {
            this.canvasManager.toggleAddersAndElevationsMode();
          }
        })
      ),
    { dispatch: false }
  );

  private getAdditionTool(
    canBranchLengthTakeoFF: boolean,
    annotationId: string,
    annotationType: AnnotationType,
    groupId: string,
    groupType: AnnotationGroupType
  ): CanvasCommand {
    let command: CanvasCommand;

    switch (groupType) {
      case AnnotationGroupType.lengthTakeoff: {
        command = {
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          tool: {
            name: AnnotationGroupType.lengthTakeoff,
          },
        };
        break;
      }
      case AnnotationGroupType.manualCountTakeoff: {
        command = {
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          tool: {
            name: AnnotationGroupType.manualCountTakeoff,
          },
        };
        break;
      }
      case AnnotationGroupType.autoCountTakeoff: {
        command = {
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          tool: {
            name: AnnotationGroupType.autoCountTakeoff,
          },
        };
        break;
      }
    }
    if (command) {
      command.tool.isAddition = true;
      command.tool.groupId = groupId;

      if (canBranchLengthTakeoFF && annotationType === AnnotationType.circle) {
        command.tool.additionStartId = annotationId;
      }
    }

    return command;
  }
}
