import { effect } from '@angular/core';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import {
  SharedGraphicalTakeoffFacade
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND, CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ToolsService } from '../../services/tools.service';

export abstract class GraphicalTakeoffToolbar {
  readonly takeoffTools: CanvasCommand[];
  readonly nonTakeoffTools: CanvasCommand[];
  readonly modeTools: CanvasCommand[];
  readonly drawingTools: CanvasCommand[];

  readonly unsubscribe$ = new Subject<void>();

  constructor(
    protected drawingCompareApi: DrawingCompareApi,
    protected isDetached: boolean,
    protected sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    protected toolsService: ToolsService
  ) {
    this.takeoffTools = toolsService.getTakeoffTools(isDetached);
    this.nonTakeoffTools = toolsService.getNonTakeoffTools(isDetached);
    this.modeTools = toolsService.getModeTools(isDetached);
    this.drawingTools = toolsService.getDrawingTools();

    effect(() => {
      const isPolarModeActive = this.sharedGraphicalTakeoffFacade.polarMode();

      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePolar) {
          tool.state = isPolarModeActive;
        }
      });
    });

    effect(() => {
      const isCrossHairEnabled = this.sharedGraphicalTakeoffFacade.isCrossHairEnabled();

      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleCrosshair) {
          tool.state = isCrossHairEnabled;
        }
      });
    });

    effect(() => {
      const isPointTextActive = this.sharedGraphicalTakeoffFacade.pointText();

      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePointText) {
          tool.state = isPointTextActive;
        }
      });
    });

    effect(() => {
      const areAnnotationsHidden = this.sharedGraphicalTakeoffFacade.areAnnotationsHidden();

      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleAnnotations) {
          tool.state = areAnnotationsHidden;
        }
      });
    });

    effect(() => {
      const isDrawingCompareModeActive = this.drawingCompareApi.drawingCompareMode();

      this.drawingTools.forEach((tool) => {
        if (tool.command === COMMAND.drawingCompare) {
          tool.state = isDrawingCompareModeActive;
        }
      });
    });

    this.startSubscribes();
  }

  private startSubscribes() {
    this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeCanvasTool) => {
      this.takeoffTools.concat(this.nonTakeoffTools).forEach((tool) => {
        if (tool.command === COMMAND.drawAnnotation) {
          tool.state = activeCanvasTool?.name === tool.tool?.name;
        }
      });
    });
  }
}
