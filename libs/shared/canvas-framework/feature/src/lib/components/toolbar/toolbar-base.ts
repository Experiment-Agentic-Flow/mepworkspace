import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { StateService } from '@hcworkspace/shared/estimating/annotations/feature';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export abstract class ToolbarBase {
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];
  modeTools: CanvasCommand[];
  shortcutTools: CanvasCommand[];
  drawingTools: CanvasCommand[];

  readonly unsubscribe$ = new Subject();

  constructor(
    protected activeCanvasService: ActiveCanvasService,
    protected toolsService: ToolsService,
    protected stateService: StateService,
    protected isDetached: boolean
  ) {
    this.takeoffTools = toolsService.getTakeoffTools(isDetached);
    this.nonTakeoffTools = toolsService.getNonTakeoffTools(isDetached);
    this.modeTools = toolsService.getModeTools(isDetached);
    this.shortcutTools = toolsService.getShortcutTools(isDetached);
    this.drawingTools = toolsService.getDrawingTools();

    this.startSubscribes();
  }

  private startSubscribes() {
    this.activeCanvasService.activeTool$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.takeoffTools.concat(this.nonTakeoffTools).forEach((tool) => {
        if (tool.command === COMMAND.drawAnnotation) {
          tool.state = value === tool.tool?.name;
        }
      });
    });

    this.activeCanvasService.polarMode$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePolar) {
          tool.state = value;
        }
      });
    });

    combineLatest([this.activeCanvasService.drawingCompareMode$, this.stateService.featureSaveOverlays$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([value, featureSaveOverlays]) => {
        this.drawingTools.forEach((tool) => {
          if (tool.command === COMMAND.drawingCompare && featureSaveOverlays) {
            tool.state = value;
          }
        });
      });

    this.activeCanvasService.isCrossHairEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleCrosshair) {
          tool.state = value;
        }
      });
    });

    this.activeCanvasService.toggleAnnotations$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleAnnotations) {
          tool.state = value;
        }
      });
    });

    this.activeCanvasService.pointText$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePointText) {
          tool.state = value;
        }
      });
    });
  }
}
