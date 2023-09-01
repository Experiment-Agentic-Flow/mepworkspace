import { Injectable, OnDestroy } from '@angular/core';
import {
  Annotation,
  AnnotationGroupType,
  AnnotationType,
  LengthTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { ToolsProvider } from './tools.provider';

@Injectable({
  providedIn: 'root',
})
export class ToolsService implements OnDestroy {
  private enableManualCountTool = false;
  private enableLengthTool = false;
  private enableAutoCountTool = false;
  private enableAutomateTakeoff = false;
  private enableAreaTool = false;
  private enableLegend = false;
  private enableDebugTool = false;
  private enableAddersAndElevations = false;
  private isMeasurementSummary = false;
  alive = true;

  constructor(private toolsProvider: ToolsProvider, stateService: StateService) {
    stateService.enableManualCountTool$.pipe(takeWhile(() => this.alive)).subscribe((enableManualCountTool) => {
      this.enableManualCountTool = enableManualCountTool;
    });
    stateService.enableLengthTool$.pipe(takeWhile(() => this.alive)).subscribe((enableLengthTool) => {
      this.enableLengthTool = enableLengthTool;
    });
    stateService.enableAutoCountTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAutoCountTool) => {
      this.enableAutoCountTool = enableAutoCountTool;
    });
    stateService.enableAutomateTakeoffTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAutomateTakeoff) => {
      this.enableAutomateTakeoff = enableAutomateTakeoff;
    });
    stateService.enableAreaTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAreaTool) => {
      this.enableAreaTool = enableAreaTool;
    });
    stateService.enableLegend$.pipe(takeWhile(() => this.alive)).subscribe((enableLegend) => {
      this.enableLegend = enableLegend;
    });
    stateService.enableDebugTool$.pipe(takeWhile(() => this.alive)).subscribe((enableDebugTool) => {
      this.enableDebugTool = enableDebugTool;
    });
    stateService.enableAddersElevation$.pipe(takeWhile(() => this.alive)).subscribe((enableAddersElevation) => {
      this.enableAddersAndElevations = enableAddersElevation;
    });
    stateService.featureMeasurementSummary$.pipe(takeWhile(() => this.alive)).subscribe((featureMeasurementSummary) => {
      this.isMeasurementSummary = featureMeasurementSummary;
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  getNavigationTools() {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.select);
    tools.push(this.toolsProvider.pan);
    tools.push(this.toolsProvider.zoomIn);
    tools.push(this.toolsProvider.zoomOut);
    tools.push(this.toolsProvider.actualSize);
    tools.push(this.toolsProvider.fitToWindow);

    return tools;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getNonTakeoffTools(detached = false) {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.polygonAnnotation);
    tools.push(this.toolsProvider.rectangleAnnotation);
    tools.push(this.toolsProvider.circleAnnotation);
    tools.push(this.toolsProvider.noteAnnotation);
    tools.push(this.toolsProvider.arrowAnnotation);
    tools.push(this.toolsProvider.lineHighlighterAnnotation);
    tools.push(this.toolsProvider.freehandHighlighterAnnotation);

    !detached && tools.push(this.toolsProvider.dimensionAnnotation);

    !detached && tools.push(this.toolsProvider.linkedViewAnnotation);

    return tools;
  }

  getWorkspaceTools() {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.rectangularWorkspaceAnnotation);
    tools.push(this.toolsProvider.polygonWorkspaceAnnotation);

    return tools;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getTakeoffTools(detached = false) {
    const tools: CanvasCommand[] = [];

    if (this.enableAreaTool) {
      tools.push(this.toolsProvider.areaTakeoffAnnotation);
    }
    if (this.enableLengthTool) {
      tools.push(this.toolsProvider.lengthTakeoffAnnotation);
    }
    if (this.enableManualCountTool) {
      tools.push(this.toolsProvider.manualCountTakeoffAnnotation);
    }
    if (this.enableAutoCountTool) {
      !detached && tools.push(this.toolsProvider.autoCount);
    }
    if (this.enableAutomateTakeoff) {
      !detached && tools.push(this.toolsProvider.automateTakeoff);
    }

    return tools;
  }

  getAdditionTool(obj: any) {
    let tool: CanvasCommand;

    switch (obj.groupType) {
      case AnnotationGroupType.lengthTakeoff: {
        tool = this.toolsProvider.lengthTakeoffAnnotation;
        break;
      }
      case AnnotationGroupType.manualCountTakeoff: {
        tool = this.toolsProvider.manualCountTakeoffAnnotation;
        break;
      }
      case AnnotationGroupType.autoCountTakeoff: {
        tool = this.toolsProvider.autoCountTakeoffAnnotation;
        break;
      }
    }
    if (tool) {
      tool.tool.isAddition = true;
      tool.tool.groupId = obj.groupId;
    }

    return tool;
  }

  getAdditionFromPointTool(annotation: Annotation) {
    const tool = this.getAdditionTool(annotation);
    if (tool && /* branching from line not supported at the moment */ annotation.type === AnnotationType.circle) {
      tool.tool.additionStartId = annotation.id;
    }
    return tool;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getModeTools(detached = false): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    if (this.enableLegend) {
      !detached && tools.push(this.toolsProvider.legend);
    }
    tools.push(this.toolsProvider.toggleAnnotations);
    tools.push(this.toolsProvider.pointText);
    tools.push(this.toolsProvider.crosshair);
    tools.push(this.toolsProvider.polar);

    return tools;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getShortcutTools(detached = false): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.cancelRun);
    tools.push(this.toolsProvider.copy);
    tools.push(this.toolsProvider.paste);
    tools.push(this.toolsProvider.undo);
    tools.push(this.toolsProvider.disconnect);
    tools.push(this.toolsProvider.uncount);
    tools.push(this.toolsProvider.combineTools([this.toolsProvider.uncount, this.toolsProvider.disconnect]));
    tools.push(this.toolsProvider.togglePolarOverride);
    tools.push(this.toolsProvider.combineTools([this.toolsProvider.togglePolarOverride, this.toolsProvider.uncount]));
    !detached && tools.push(this.toolsProvider.autoCountSearch);
    tools.push(this.toolsProvider.addToRun);
    !detached && tools.push(this.toolsProvider.nextDrawing);
    !detached && tools.push(this.toolsProvider.previousDrawing);
    !detached && tools.push(this.toolsProvider.previouslySelectedDrawing);
    !detached && tools.push(this.toolsProvider.nextSelectedDrawing);
    !detached && tools.push(this.toolsProvider.openLayerSelector);
    !detached && tools.push(this.toolsProvider.openStyleSelector);
    if (this.enableAddersAndElevations) {
      !detached && tools.push(this.toolsProvider.toggleAddersAndElevations);
    }

    return tools;
  }

  getDrawingTools(): CanvasCommand[] {
    const tools: CanvasCommand[] = [];
    tools.push(this.toolsProvider.drawingCompare);
    tools.push(this.toolsProvider.renameCurrentDrawing);

    if (this.isMeasurementSummary) {
      tools.push(this.toolsProvider.measurementSummary);
    }
    tools.push(this.toolsProvider.downloadActiveDrawing);

    return tools;
  }

  getDebugTools(): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    if (this.enableDebugTool) {
      tools.push(this.toolsProvider.debugTool);
    }

    return tools;
  }
}
